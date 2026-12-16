// POST /api/webhooks/jira: verifies a Jira Cloud webhook, filters it, and starts
// the agent workflow on GitHub Actions. Kept free of local imports on purpose.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from 'node:process';

const WORKFLOW_FILE = 'jira-agent.yml';
const MAX_BODY_BYTES = 1_000_000;

interface JiraEvent {
  webhookEvent?: string;
  user?: { accountId?: string };
  issue?: {
    key?: string;
    fields?: { assignee?: { accountId?: string } | null; project?: { key?: string } };
  };
  changelog?: { items?: { field?: string; fieldId?: string; to?: string | null }[] };
}

export function isValidSignature(rawBody: string, header: string | null, secret: string): boolean {
  if (!header?.startsWith('sha256=')) return false;
  const expected = Buffer.from(createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex'));
  const received = Buffer.from(header.slice('sha256='.length));
  return expected.length === received.length && timingSafeEqual(expected, received);
}

const list = (value: string | undefined) =>
  (value ?? '').split(',').map((item) => item.trim()).filter(Boolean);

/** Returns why an event is ignored, or null when the agent should run. */
export function ignoreReason(
  event: JiraEvent,
  botAccountId: string,
  projectKeys: string[],
  allowedActors: string[],
): string | null {
  const key = event.issue?.key ?? '';
  if (!/^[A-Z][A-Z0-9_]+-\d+$/.test(key)) return 'no valid issue key';

  // No loop risk when the agent shares a person's account: only a new assignment
  // triggers, and the agent never creates or assigns issues.
  const actor = event.user?.accountId;
  if (!actor) return 'unknown actor';
  if (allowedActors.length && !allowedActors.includes(actor)) return 'actor is not allowed';

  const project = key.slice(0, key.lastIndexOf('-'));
  if (projectKeys.length && !projectKeys.includes(project)) return 'project is not allowed';
  if (event.issue?.fields?.assignee?.accountId !== botAccountId) return 'not assigned to the bot';

  if (event.webhookEvent === 'jira:issue_created') return null;
  if (event.webhookEvent === 'jira:issue_updated') {
    const newlyAssigned = event.changelog?.items?.some(
      (item) => (item.fieldId ?? item.field) === 'assignee' && item.to === botAccountId,
    );
    return newlyAssigned ? null : 'assignee did not change to the bot';
  }
  return 'unsupported event type';
}

function github(path: string, token: string, init: RequestInit = {}) {
  return fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'jira-ai-agent',
    },
    signal: AbortSignal.timeout(8_000),
  });
}

const reply = (status: number, body: Record<string, unknown>) => Response.json(body, { status });

export async function POST(request: Request): Promise<Response> {
  const secret = env.JIRA_WEBHOOK_SECRET;
  const botAccountId = env.JIRA_BOT_ACCOUNT_ID;
  const token = env.GITHUB_DISPATCH_TOKEN;
  const repo = env.GITHUB_REPO;
  if (!secret || !botAccountId || !token || !repo) {
    console.error('Jira webhook is missing required environment variables.');
    return reply(503, { error: 'Not configured.' });
  }

  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) {
    return reply(413, { error: 'Payload too large.' });
  }
  const raw = await request.text();
  if (!isValidSignature(raw, request.headers.get('x-hub-signature'), secret)) {
    return reply(401, { error: 'Invalid signature.' });
  }

  let event: JiraEvent;
  try {
    event = JSON.parse(raw) as JiraEvent;
  } catch {
    return reply(400, { error: 'Invalid JSON.' });
  }

  const reason = ignoreReason(
    event,
    botAccountId,
    list(env.JIRA_PROJECT_KEYS),
    list(env.JIRA_ALLOWED_ACTOR_IDS),
  );
  // 200 for ignored events, otherwise Jira treats them as failures.
  if (reason) return reply(200, { ignored: reason });
  const issueKey = event.issue!.key!;

  try {
    // Daily cap, counted from GitHub so it holds across serverless instances.
    const maxPerDay = Number(env.MAX_RUNS_PER_DAY) || 20;
    const today = new Date().toISOString().slice(0, 10);
    const runs = await github(
      `/repos/${repo}/actions/workflows/${WORKFLOW_FILE}/runs?per_page=1&created=%3E%3D${today}`,
      token,
    );
    if (!runs.ok) throw new Error(`Listing runs failed: ${runs.status}`);
    const { total_count: total } = (await runs.json()) as { total_count: number };
    if (total >= maxPerDay) {
      console.warn(`Daily run cap reached, skipping ${issueKey}.`);
      return reply(200, { ignored: 'daily run cap reached' });
    }

    const dispatch = await github(`/repos/${repo}/actions/workflows/${WORKFLOW_FILE}/dispatches`, token, {
      method: 'POST',
      body: JSON.stringify({ ref: env.GITHUB_BASE_BRANCH || 'main', inputs: { issue_key: issueKey } }),
    });
    if (!dispatch.ok) throw new Error(`Dispatch failed: ${dispatch.status}`);
  } catch (error) {
    console.error(`Could not start agent for ${issueKey}:`, error);
    // 5xx makes Jira retry. Duplicate runs are caught by the workflow and the agent.
    return reply(502, { error: 'Could not start the agent.' });
  }

  return reply(202, { queued: issueKey });
}
