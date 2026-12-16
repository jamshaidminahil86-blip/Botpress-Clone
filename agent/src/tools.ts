// Tool schemas and implementations exposed to the model.
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { ToolDefinition } from './llm.ts';
import { type CheckResult, resolveInRepo } from './sandbox.ts';

function tool(name: string, description: string, properties: Record<string, unknown>, required: string[] = Object.keys(properties)): ToolDefinition {
  return {
    type: 'function',
    function: { name, description, parameters: { type: 'object', properties, required, additionalProperties: false } },
  };
}

const str = (description: string) => ({ type: 'string', description });
const int = (description: string) => ({ type: 'integer', description });

export const TOOLS: ToolDefinition[] = [
  tool('submit_plan', 'Record your execution plan. Call this first.', {
    plan: str('Numbered steps, the files you expect to touch, and how you will verify.'),
  }),
  tool('list_files', 'List files under a directory.', { directory: str('Repo-relative directory, "." for the root') }),
  tool('search_codebase', 'Case-insensitive literal text search. Returns path:line: text.', {
    query: str('Text to find'),
  }),
  tool('read_file', 'Read a file with line numbers.', {
    path: str('Repo-relative path'),
    start_line: int('First line, from 1'),
    end_line: int('Last line'),
  }, ['path']),
  tool('replace_in_file', 'Replace one exact, unique snippet. Preferred for editing existing files.', {
    path: str('Repo-relative path'),
    old_text: str('Exact existing text, without line numbers. Must occur exactly once.'),
    new_text: str('Replacement text'),
  }),
  tool('write_file', 'Create a file, or replace its whole content.', {
    path: str('Repo-relative path'),
    content: str('Complete file content'),
  }),
  tool('run_tests', 'Run the type check and production build.', {}),
  tool('git_commit_and_push', 'Finish the ticket. Allowed only after run_tests passed on your latest changes.', {
    commit_message: str('Short imperative subject line'),
    summary: str('What changed and why, for the pull request and the Jira comment'),
  }),
  tool('report_blocked', 'Stop because the ticket cannot be completed safely.', {
    reason: str('What is missing or why it cannot be done'),
  }),
];

export type Outcome =
  | { status: 'done'; commitMessage: string; summary: string; checks: string; files: string[] }
  | { status: 'blocked'; reason: string; log?: string };

export interface ToolContext {
  root: string;
  outputLimit: number;
  runChecks: () => Promise<CheckResult>;
  changedFiles: () => Promise<string[]>;
  commitAndPush: (message: string) => Promise<void>;
  onPlan: (plan: string) => Promise<void>;
}

async function walk(root: string, directory: string): Promise<string[]> {
  const found: string[] = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (['.git', 'node_modules', 'dist'].includes(entry.name)) continue;
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) found.push(...(await walk(root, full)));
    else if (entry.isFile() && !/^\.env(?!\.example)/.test(entry.name)) {
      found.push(path.relative(root, full).replaceAll('\\', '/'));
    }
  }
  return found;
}

export function createToolbox(context: ToolContext) {
  const { root, outputLimit } = context;
  let verified: string | null = null; // check summary, valid until the next write
  let outcome: Outcome | null = null;

  const clip = (text: string) =>
    text.length > outputLimit ? `${text.slice(0, outputLimit)}\n[truncated; narrow the request]` : text;

  async function run(name: string, args: Record<string, any>): Promise<string> {
    switch (name) {
      case 'submit_plan':
        await context.onPlan(String(args.plan));
        return 'Plan recorded. Carry it out.';

      case 'list_files': {
        const requested = String(args.directory || '.');
        const directory = requested === '.' ? await resolveInRepo(root, '', 'read') : await resolveInRepo(root, requested, 'read');
        return (await walk(await resolveInRepo(root, '', 'read'), directory)).join('\n');
      }

      case 'search_codebase': {
        const query = String(args.query).toLowerCase();
        if (!query) throw new Error('query is empty');
        const base = await resolveInRepo(root, '', 'read');
        const matches: string[] = [];
        for (const file of await walk(base, base)) {
          const full = path.join(base, file);
          if (/lock/.test(file) || (await stat(full)).size > 300_000) continue;
          (await readFile(full, 'utf8')).split('\n').forEach((line, index) => {
            if (line.toLowerCase().includes(query)) matches.push(`${file}:${index + 1}: ${line.trim().slice(0, 160)}`);
          });
          if (matches.length >= 60) break;
        }
        return matches.slice(0, 60).join('\n') || 'No matches.';
      }

      case 'read_file': {
        const lines = (await readFile(await resolveInRepo(root, String(args.path), 'read'), 'utf8')).split('\n');
        const start = Math.max(1, Number(args.start_line) || 1);
        const end = Math.min(lines.length, Number(args.end_line) || lines.length);
        const body = lines.slice(start - 1, end).map((line, i) => `${start + i}| ${line}`).join('\n');
        return `${lines.length} lines in file\n${body}`;
      }

      case 'write_file': {
        const full = await resolveInRepo(root, String(args.path), 'write');
        await mkdir(path.dirname(full), { recursive: true });
        await writeFile(full, String(args.content));
        verified = null;
        return `Wrote ${args.path}.`;
      }

      case 'replace_in_file': {
        const full = await resolveInRepo(root, String(args.path), 'write');
        const original = await readFile(full, 'utf8');
        // The model sends \n line endings. Match the file's own.
        const eol = original.includes('\r\n') ? '\r\n' : '\n';
        const fit = (text: unknown) => String(text).replace(/\r?\n/g, eol);
        const parts = original.split(fit(args.old_text));
        if (parts.length !== 2) throw new Error(`old_text occurs ${parts.length - 1} times; it must occur exactly once.`);
        await writeFile(full, parts.join(fit(args.new_text)));
        verified = null;
        return `Edited ${args.path}.`;
      }

      case 'run_tests': {
        const result = await context.runChecks();
        verified = result.passed ? result.summary : null;
        return result.passed ? result.summary : `${result.summary}\n${result.log}`;
      }

      case 'git_commit_and_push': {
        if (!verified) throw new Error('Run run_tests successfully on your latest changes first.');
        const files = await context.changedFiles();
        if (!files.length) throw new Error('There are no changes to commit.');
        const commitMessage = String(args.commit_message).split('\n')[0].slice(0, 100);
        await context.commitAndPush(commitMessage);
        outcome = { status: 'done', commitMessage, summary: String(args.summary), checks: verified, files };
        return 'Committed and pushed.';
      }

      case 'report_blocked':
        outcome = { status: 'blocked', reason: String(args.reason) };
        return 'Recorded.';

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  }

  return {
    get outcome() {
      return outcome;
    },
    async execute(name: string, rawArgs: string): Promise<string> {
      try {
        return clip(await run(name, JSON.parse(rawArgs || '{}')));
      } catch (error) {
        // Errors go back to the model so it can correct itself.
        return clip(`Error: ${error instanceof Error ? error.message : String(error)}`);
      }
    },
  };
}
