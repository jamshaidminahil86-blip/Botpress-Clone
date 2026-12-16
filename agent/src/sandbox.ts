// Path confinement for file tools, and a container sandbox for running repo code.
import { execFile } from 'node:child_process';
import { cp, lstat, mkdtemp, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

// Files the agent may never change: CI, the agent itself, dependencies, build and deploy
// config. Changing any of these could run code with secrets or weaken the checks.
const PROTECTED = [
  /^\.github\//,
  /^agent\//,
  /^api\/webhooks\//,
  /(^|\/)package(-lock)?\.json$/,
  /(^|\/)bun\.lockb?$/,
  /(^|\/)(vite|vitest|eslint|postcss|tailwind|babel)\.config\./,
  /(^|\/)tsconfig[^/]*\.json$/,
  /(^|\/)vercel\.(json|ts)$/,
  /(^|\/)\.(npmrc|gitattributes|gitmodules|gitignore)$/,
  /(^|\/)(firestore\.rules|firebase[^/]*\.json)$/,
];
const SECRET = /(^|\/)\.env(\.(?!example$)[^/]*)?$/;

export async function resolveInRepo(root: string, requested: string, mode: 'read' | 'write'): Promise<string> {
  const relative = path.posix.normalize(requested.replaceAll('\\', '/')).replace(/^\.\//, '');
  if (path.posix.isAbsolute(relative) || /^[a-z]:/i.test(relative) || relative === '..' || relative.startsWith('../')) {
    throw new Error(`Path escapes the repository: ${requested}`);
  }
  const lower = relative.toLowerCase();
  if (/(^|\/)(\.git|node_modules)(\/|$)/.test(lower)) throw new Error(`Path is off limits: ${requested}`);
  if (SECRET.test(lower)) throw new Error('Environment files are off limits.');
  if (mode === 'write' && PROTECTED.some((pattern) => pattern.test(lower))) {
    throw new Error(`${relative} is protected. If the ticket needs it, call report_blocked.`);
  }

  // Reject symlinks anywhere along the path, so a link cannot lead outside the repo.
  const realRoot = await realpath(root);
  let current = realRoot;
  for (const part of relative.split('/')) {
    current = path.join(current, part);
    const stats = await lstat(current).catch(() => null);
    if (stats?.isSymbolicLink()) throw new Error(`Symbolic links are not allowed: ${requested}`);
  }
  return current;
}

export function exec(
  command: string,
  args: string[],
  options: { cwd?: string; timeoutMs?: number; env?: NodeJS.ProcessEnv } = {},
): Promise<{ code: number; output: string }> {
  return new Promise((resolve) => {
    execFile(
      command,
      args,
      { cwd: options.cwd, env: options.env, timeout: options.timeoutMs ?? 120_000, maxBuffer: 10 * 1024 * 1024 },
      (error, stdout, stderr) => {
        const code = error ? (typeof error.code === 'number' ? error.code : 1) : 0;
        const output = `${stdout}${stderr}` || error?.message || '';
        resolve({ code, output });
      },
    );
  });
}

export interface CheckResult {
  passed: boolean;
  summary: string; // one line per check
  log: string; // tail of the first failing check
}

export const CHECK_SCRIPTS = ['lint', 'build'];

/**
 * Runs the project's checks on a throwaway copy inside a container with no network and
 * no environment variables. LLM-written code never runs next to the runner's secrets,
 * and nothing it writes reaches the real checkout.
 */
export async function runChecks(repoDir: string, image = 'node:26-bookworm-slim'): Promise<CheckResult> {
  const copy = await mkdtemp(path.join(tmpdir(), 'agent-check-'));
  try {
    await cp(repoDir, copy, {
      recursive: true,
      verbatimSymlinks: true,
      filter: (source) => path.basename(source) !== '.git',
    });
    const user = process.getuid ? ['--user', `${process.getuid()}:${process.getgid!()}`] : [];
    const lines: string[] = [];
    for (const script of CHECK_SCRIPTS) {
      const { code, output } = await exec(
        'docker',
        [
          'run', '--rm', '--network', 'none', '--cap-drop', 'ALL',
          '--security-opt', 'no-new-privileges', '--pids-limit', '512',
          '--memory', '2g', '--cpus', '2', ...user,
          '-e', 'HOME=/tmp', '-e', 'CI=true',
          '-v', `${copy}:/work`, '-w', '/work',
          image, 'timeout', '300', 'npm', 'run', script,
        ],
        { timeoutMs: 330_000 },
      );
      lines.push(`npm run ${script}: ${code === 0 ? 'passed' : `failed (exit ${code})`}`);
      if (code !== 0) return { passed: false, summary: lines.join('\n'), log: output.slice(-4_000) };
    }
    return { passed: true, summary: lines.join('\n'), log: '' };
  } finally {
    await rm(copy, { recursive: true, force: true });
  }
}
