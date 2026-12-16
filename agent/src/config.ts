import type { JiraConfig } from './jira.ts';

type Env = Record<string, string | undefined>;

export function required(env: Env, name: string): string {
  const value = env[name]?.trim();
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

export function jiraConfig(env: Env): JiraConfig {
  return {
    baseUrl: required(env, 'JIRA_BASE_URL'),
    apiBase: env.JIRA_API_BASE?.trim() || undefined,
    email: required(env, 'JIRA_EMAIL'),
    apiToken: required(env, 'JIRA_API_TOKEN'),
  };
}

export function loadConfig(env: Env) {
  const number = (name: string, fallback: number) => Number(env[name]) || fallback;
  const issueKey = required(env, 'ISSUE_KEY');
  if (!/^[A-Z][A-Z0-9_]+-\d+$/.test(issueKey)) throw new Error(`Invalid issue key: ${issueKey}`);
  return {
    issueKey,
    jira: jiraConfig(env),
    status: {
      inProgress: env.JIRA_STATUS_IN_PROGRESS || 'In Progress',
      inReview: env.JIRA_STATUS_IN_REVIEW || 'In Review',
      blocked: env.JIRA_STATUS_BLOCKED || 'Blocked',
    },
    git: {
      dir: env.WORK_DIR || process.cwd(),
      repo: required(env, 'GITHUB_REPOSITORY'),
      token: required(env, 'GITHUB_TOKEN'),
      baseBranch: env.GITHUB_BASE_BRANCH || 'main',
    },
    llm: {
      apiKey: required(env, 'GROQ_API_KEY'),
      model: env.GROQ_MODEL || 'openai/gpt-oss-120b',
      maxCompletionTokens: number('MAX_COMPLETION_TOKENS', 8_192),
    },
    limits: {
      maxIterations: number('MAX_ITERATIONS', 30),
      maxTotalTokens: number('MAX_TOTAL_TOKENS', 400_000),
      contextCharBudget: number('CONTEXT_CHAR_BUDGET', 60_000),
      maxMinutes: number('MAX_MINUTES', 20),
    },
  };
}

/** Strips secret values from anything that is logged or posted. */
export function redact(text: string, env: Env = process.env): string {
  let clean = text;
  for (const name of ['GROQ_API_KEY', 'JIRA_API_TOKEN', 'GITHUB_TOKEN']) {
    const value = env[name];
    if (value && value.length > 6) clean = clean.replaceAll(value, '[redacted]');
  }
  return clean;
}
