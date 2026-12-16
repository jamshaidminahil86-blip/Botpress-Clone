// Last resort: tell the ticket when a run died before the agent could report.
import { existsSync } from 'node:fs';
import { jiraConfig, required } from './config.ts';
import { JiraClient } from './jira.ts';

const { env } = process;
if (!env.REPORTED_MARKER || !existsSync(env.REPORTED_MARKER)) {
  const key = required(env, 'ISSUE_KEY');
  if (!/^[A-Z][A-Z0-9_]+-\d+$/.test(key)) throw new Error('Invalid issue key');
  const jira = new JiraClient(jiraConfig(env));
  await jira.comment(key, [
    { text: 'The AI agent run failed or was cancelled before it could finish.' },
    { link: required(env, 'RUN_URL'), label: 'View the run log' },
  ]);
  await jira.transition(key, env.JIRA_STATUS_BLOCKED || 'Blocked');
}
