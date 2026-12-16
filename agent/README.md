# Jira AI agent

Assign a Jira ticket to the bot user. The agent plans, edits the code, runs the checks, opens a pull request and reports on the ticket. It never merges.

## 1. Architecture

```mermaid
flowchart TD
  J[Jira Cloud] -->|signed webhook| V[Vercel: api/webhooks/jira.ts]
  V -->|verify, filter, daily cap| D[GitHub workflow_dispatch]
  V -->|202 at once| J
  D --> R[Actions runner: agent/src/main.ts]
  R <-->|read ticket, comment, transition| J
  R <-->|tool calling| G[Groq]
  R -->|copy of repo| S[Docker sandbox: no network, no secrets]
  S -->|lint and build result| R
  R -->|push KEY-ai-fix, open PR| H[GitHub]
```

The background worker is the Actions job, so no queue or server is needed.

```
api/webhooks/jira.ts        webhook: HMAC check, filtering, dispatch
.github/workflows/jira-agent.yml
agent/
  src/main.ts               orchestration and Jira reporting
  src/loop.ts               system prompt, agent loop, guardrails, context compaction
  src/tools.ts              tool schemas and implementations
  src/sandbox.ts            path confinement, container checks
  src/git.ts                branch, push, pull request
  src/jira.ts               Jira REST v3 client
  src/llm.ts                Groq client
  src/config.ts             environment and redaction
  src/report-failure.ts     reports runs that crash or time out
  tests/agent.test.ts
  .env.example
```

## 2. Setup

All variables are listed in [.env.example](.env.example).

### Jira Cloud (needs a Jira admin)

**Using your own account instead of a bot user:** skip step 1 and do steps 2 and 3 as yourself. Every ticket assigned to you in the listed projects then starts the agent, and its comments appear under your name, marked `[AI agent]`. Set `JIRA_ALLOWED_ACTOR_IDS` to your own account ID.

1. **Bot user.** Invite a new account such as "AI Agent" (it takes a user seat). Add it to the project with permission to browse, be assigned, comment and transition issues.
2. **API token.** Signed in as the bot, open <https://id.atlassian.com/manage-profile/security/api-tokens> and create a token. Note its expiry date.
3. **Account ID.** Still as the bot, open `https://YOUR-SITE.atlassian.net/rest/api/3/myself` and copy `accountId`.
4. **Workflow.** Make sure the statuses `In Progress`, `In Review` and `Blocked` exist and that transitions lead to them. "Any status" transitions are simplest. If your names differ, set the `JIRA_STATUS_*` variables.
5. **Webhook.** Settings > System > WebHooks > Create:
   - URL: `https://YOUR-APP.vercel.app/api/webhooks/jira`
   - Secret: the same value as `JIRA_WEBHOOK_SECRET`
   - JQL: `project = BOT AND assignee = "BOT-ACCOUNT-ID"`
   - Events: Issue **created** and **updated**

No Automation rule is needed, and adding one would trigger twice. The webhook only accepts calls signed with `X-Hub-Signature`, which an Automation "Send web request" action does not produce.

### GitHub (needs a repository admin)

1. Settings > Secrets and variables > Actions: add the secrets `GROQ_API_KEY`, `JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_API_TOKEN`.
2. Settings > Actions > General: enable **Allow GitHub Actions to create and approve pull requests**.
3. Protect `main`: require a pull request with at least one review.
4. Create a fine-grained token for Vercel, limited to this repository, with **Actions: read and write** only.
5. Commit and push these files to `main`. The workflow cannot be dispatched until it is there.

### Vercel

Add the Vercel variables from `.env.example` to **Production only**, then deploy.

### Groq

The defaults assume a paid plan. On the free plan, check your limits at <https://console.groq.com/settings/limits>. At about 8K tokens per minute, add these repository variables, and expect only small tickets to succeed:

| Variable | Free plan value |
|---|---|
| `CONTEXT_CHAR_BUDGET` | `9000` |
| `MAX_COMPLETION_TOKENS` | `2500` |
| `MAX_ITERATIONS` | `25` |
| `MAX_TOTAL_TOKENS` | `180000` |

## 3. Using it

Write a specific ticket and assign it to the bot. To retry a blocked ticket, fix the cause, delete the `KEY-ai-fix` branch if it exists, then unassign and reassign.

Run the agent's own tests with `npx tsx --test agent/tests/agent.test.ts`.

## 4. Security

| Risk | Control |
|---|---|
| Forged webhooks | HMAC-SHA256 over the raw body, constant-time comparison |
| Infinite loops | Only a new assignment triggers, and the agent never creates or assigns tickets |
| Runaway cost | Daily run cap, one run per ticket, iteration, token and time limits |
| Prompt injection from ticket text | Limited tools, no shell, protected files, human review of every PR |
| Generated code stealing secrets | Checks run in a container with no network or environment variables |
| Preview builds running unreviewed code | `vercel.json` disables deployments for `*-ai-fix` branches |
| Overwriting work | No force push; an existing branch blocks the run |

Also:

- Set `JIRA_PROJECT_KEYS` and `JIRA_ALLOWED_ACTOR_IDS`. Anyone who can assign to the bot can make it write code.
- Ticket text and source code are sent to Groq. Do not put secrets or customer data in tickets.
- Rotate the Jira, Groq and GitHub tokens regularly.
- Read the diff before running a PR branch locally.
- The webhook has no per-IP rate limit. Add a Vercel Firewall rule if the URL is abused.

## 5. Limits

- The only checks are `npm run lint` (type check) and `npm run build`. The app has no test suite, so a passing run does not prove the behaviour is correct.
- The agent cannot add dependencies or change build, CI or deploy config. Such tickets end as Blocked.
- Pull requests opened with the Actions token do not trigger other workflows.
- Attachments: up to five, text files only.
