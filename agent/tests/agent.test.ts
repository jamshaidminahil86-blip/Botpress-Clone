// Run with: npx tsx --test agent/tests/agent.test.ts
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { ignoreReason, isValidSignature, POST } from '../../api/webhooks/jira.ts';
import type { Message } from '../src/llm.ts';
import { compact } from '../src/loop.ts';
import { describeTask, runAgent } from '../src/main.ts';
import { exec, resolveInRepo } from '../src/sandbox.ts';

const BOT = 'bot-1';
const assigned = (overrides: Record<string, unknown> = {}) => ({
  webhookEvent: 'jira:issue_updated',
  user: { accountId: 'human-1' },
  issue: { key: 'BOT-1', fields: { assignee: { accountId: BOT } } },
  changelog: { items: [{ field: 'assignee', to: BOT }] },
  ...overrides,
});

test('webhook filter only accepts a fresh assignment to the bot', () => {
  const check = (event: object) => ignoreReason(event, BOT, ['BOT'], []);
  assert.equal(check(assigned()), null);
  assert.equal(check(assigned({ webhookEvent: 'jira:issue_created', changelog: undefined })), null);
  assert.equal(check(assigned({ user: { accountId: BOT } })), null, 'assigning to yourself works');
  assert.ok(check(assigned({ user: { accountId: BOT }, changelog: { items: [] } })), 'comments must not loop');
  assert.ok(check(assigned({ changelog: { items: [{ field: 'status', to: '3' }] } })));
  assert.ok(check(assigned({ issue: { key: 'OTHER-1', fields: { assignee: { accountId: BOT } } } })));
});

test('webhook signature is verified', () => {
  const signature = `sha256=${createHmac('sha256', 's3cret').update('{}').digest('hex')}`;
  assert.ok(isValidSignature('{}', signature, 's3cret'));
  assert.ok(!isValidSignature('{} ', signature, 's3cret'));
  assert.ok(!isValidSignature('{}', null, 's3cret'));
});

test('webhook dispatches once and rejects unsigned calls', async (t) => {
  Object.assign(process.env, {
    JIRA_WEBHOOK_SECRET: 's3cret', JIRA_BOT_ACCOUNT_ID: BOT, GITHUB_DISPATCH_TOKEN: 'x', GITHUB_REPO: 'o/r',
  });
  const calls: string[] = [];
  t.mock.method(globalThis, 'fetch', async (url: string) => {
    calls.push(url);
    return url.includes('/runs?') ? Response.json({ total_count: 0 }) : new Response(null, { status: 204 });
  });
  const body = JSON.stringify(assigned());
  const send = (signature: string) =>
    POST(new Request('http://x/api/webhooks/jira', { method: 'POST', body, headers: { 'x-hub-signature': signature } }));

  assert.equal((await send('sha256=bad')).status, 401);
  assert.equal(calls.length, 0);
  assert.equal((await send(`sha256=${createHmac('sha256', 's3cret').update(body).digest('hex')}`)).status, 202);
  assert.equal(calls.filter((url) => url.endsWith('/dispatches')).length, 1);
});

test('file tools stay inside the repository and away from protected files', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'agent-path-'));
  for (const bad of ['../x', '/etc/passwd', 'C:/x', 'src/../../x', '.git/config', '.env', '.ENV.local']) {
    await assert.rejects(resolveInRepo(root, bad, 'read'), bad);
  }
  for (const bad of ['.github/workflows/a.yml', 'agent/src/main.ts', 'package.json', 'vite.config.js', 'vercel.json']) {
    await assert.rejects(resolveInRepo(root, bad, 'write'), bad);
  }
  await resolveInRepo(root, 'src/App.tsx', 'write');
  await resolveInRepo(root, '.env.example', 'read');
});

test('the agent skips its own comments but keeps yours', () => {
  const task = describeTask({
    key: 'BOT-1', url: '', summary: '', description: '', issueType: 'Task', priority: 'None', assigneeId: BOT, attachments: [],
    comments: [
      { author: 'Me', authorId: BOT, body: '[AI agent]\nPicked up' },
      { author: 'Me', authorId: BOT, body: 'Use the blue button' },
    ],
  }, 5_000);
  assert.match(task, /blue button/);
  assert.doesNotMatch(task, /Picked up/);
});

test('compaction elides old tool output but keeps the pairing', () => {
  const messages: Message[] = [
    { role: 'system', content: 's' },
    { role: 'user', content: 'task' },
    { role: 'tool', tool_call_id: '1', content: 'a'.repeat(5_000) },
    { role: 'tool', tool_call_id: '2', content: 'b'.repeat(500) },
  ];
  const result = compact(messages, 1_000);
  assert.equal(result.length, messages.length);
  assert.match(result[2].content!, /elided/);
  assert.equal(result[3].content, messages[3].content);
});

test('end to end: ticket to pushed branch, pull request and Jira report', async (t) => {
  // Real git against a local bare remote. Jira, Groq and GitHub are faked at fetch.
  const base = await mkdtemp(path.join(tmpdir(), 'agent-e2e-'));
  const remote = path.join(base, 'remote.git');
  const work = path.join(base, 'work');
  const git = async (cwd: string, ...args: string[]) => {
    const { code, output } = await exec('git', args, { cwd });
    assert.equal(code, 0, output);
    return output;
  };
  await mkdir(path.join(work, 'src'), { recursive: true });
  await git(base, 'init', '--bare', remote);
  await git(work, 'init', '-b', 'main');
  await writeFile(path.join(work, 'src', 'title.ts'), "export const title = 'Helo';\r\n");
  await git(work, 'add', '-A');
  await git(work, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-m', 'init');
  await git(work, 'remote', 'add', 'origin', remote);
  await git(work, 'push', 'origin', 'main');

  const script: [string, object][] = [
    ['submit_plan', { plan: '1. Fix typo' }],
    ['git_commit_and_push', { commit_message: 'too early', summary: 'x' }],
    ['replace_in_file', { path: 'src/title.ts', old_text: "'Helo';\n", new_text: "'Hello';\n" }],
    ['run_tests', {}],
    ['git_commit_and_push', { commit_message: 'Fix title typo', summary: 'Corrected the title.' }],
  ];
  const jiraWrites: string[] = [];
  let pullBody = '';

  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit = {}) => {
    if (url.startsWith('https://api.groq.com')) {
      const [name, args] = script.shift()!;
      const call = { id: `c${script.length}`, type: 'function', function: { name, arguments: JSON.stringify(args) } };
      return Response.json({
        choices: [{ message: { role: 'assistant', content: null, tool_calls: [call] }, finish_reason: 'tool_calls' }],
        usage: { total_tokens: 100 },
      });
    }
    if (url.startsWith('https://api.github.com')) {
      if (init.method !== 'POST') return Response.json([]);
      pullBody = JSON.parse(String(init.body)).body;
      return Response.json({ html_url: 'https://github.com/o/r/pull/1' });
    }
    if (init.method === 'POST') {
      jiraWrites.push(`${url.split('/').pop()} ${init.body}`);
      return Response.json({});
    }
    if (url.endsWith('/myself')) return Response.json({ accountId: BOT });
    if (url.endsWith('/transitions')) {
      return Response.json({
        transitions: ['In Progress', 'In Review'].map((name, id) => ({ id: String(id), name, to: { name } })),
      });
    }
    return Response.json({ fields: { summary: 'Fix typo', assignee: { accountId: BOT } } });
  });

  const outcome = await runAgent(
    {
      ISSUE_KEY: 'BOT-1', JIRA_BASE_URL: 'https://x.atlassian.net', JIRA_EMAIL: 'bot@x', JIRA_API_TOKEN: 'jira-token',
      GROQ_API_KEY: 'groq-key', GITHUB_REPOSITORY: 'o/r', GITHUB_TOKEN: 'gh-token', WORK_DIR: work,
    },
    async () => ({ passed: true, summary: 'npm run lint: passed', log: '' }),
  );

  assert.equal(outcome.status, 'done');
  assert.equal(script.length, 0);
  assert.match(await git(remote, 'show', 'BOT-1-ai-fix:src/title.ts'), /'Hello';/);
  assert.match(await readFile(path.join(work, 'src', 'title.ts'), 'utf8'), /\r\n$/);
  assert.match(pullBody, /BOT-1/);
  assert.ok(jiraWrites.some((w) => w.startsWith('comment') && w.includes('pull/1')));
  assert.equal(jiraWrites.filter((w) => w.startsWith('transitions')).length, 2);
});
