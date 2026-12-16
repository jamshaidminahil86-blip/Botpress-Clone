// Minimal Jira Cloud REST v3 client.

export interface JiraConfig {
  baseUrl: string; // https://your-site.atlassian.net
  apiBase?: string; // set only for scoped tokens: https://api.atlassian.com/ex/jira/<cloudId>
  email: string;
  apiToken: string;
}

export interface Ticket {
  key: string;
  url: string;
  summary: string;
  description: string;
  issueType: string;
  priority: string;
  assigneeId: string | null;
  comments: { author: string; authorId: string; body: string }[];
  attachments: { filename: string; content: string }[];
}

interface AdfNode {
  type: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  content?: AdfNode[];
}

/** Starts every comment the agent writes, so they can be told apart from a person's. */
export const AGENT_MARK = '[AI agent]';

export type Block = { text: string } | { code: string } | { link: string; label: string };

const BLOCK_TYPES = new Set(['paragraph', 'heading', 'codeBlock', 'listItem', 'blockquote', 'tableRow']);
const TEXT_FILE = /\.(txt|log|md|json|csv|ya?ml|xml|html|css|[jt]sx?)$/i;
const MAX_ATTACHMENT_BYTES = 100_000;

export function adfToText(node: AdfNode | null | undefined): string {
  if (!node) return '';
  if (node.text) return node.text;
  if (node.type === 'hardBreak') return '\n';
  if (node.type === 'mention') return String(node.attrs?.text ?? '');
  if (node.type === 'inlineCard') return String(node.attrs?.url ?? '');
  const inner = (node.content ?? []).map(adfToText).join('');
  return BLOCK_TYPES.has(node.type) ? `${inner}\n` : inner;
}

export function toAdf(blocks: Block[]) {
  const content: AdfNode[] = blocks.map((block) => {
    if ('code' in block) {
      return { type: 'codeBlock', content: [{ type: 'text', text: block.code || ' ' }] };
    }
    if ('link' in block) {
      return {
        type: 'paragraph',
        content: [{ type: 'text', text: block.label, marks: [{ type: 'link', attrs: { href: block.link } }] }],
      };
    }
    return { type: 'paragraph', content: [{ type: 'text', text: block.text || ' ' }] };
  });
  return { type: 'doc', version: 1, content };
}

export class JiraClient {
  private config: JiraConfig;

  constructor(config: JiraConfig) {
    this.config = config;
  }

  private async request(path: string, init: RequestInit = {}): Promise<Response> {
    const { apiBase, baseUrl, email, apiToken } = this.config;
    const response = await fetch(`${(apiBase || baseUrl).replace(/\/$/, '')}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Basic ${Buffer.from(`${email}:${apiToken}`).toString('base64')}`,
      },
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 300);
      throw new Error(`Jira ${init.method ?? 'GET'} ${path} failed: ${response.status} ${detail}`);
    }
    return response;
  }

  async getTicket(key: string): Promise<Ticket> {
    const response = await this.request(
      `/rest/api/3/issue/${encodeURIComponent(key)}?fields=summary,description,issuetype,priority,comment,attachment,assignee`,
    );
    const { fields } = (await response.json()) as { fields: any };

    const attachments: Ticket['attachments'] = [];
    for (const file of (fields.attachment ?? []).slice(0, 5)) {
      const isText = String(file.mimeType).startsWith('text/') || TEXT_FILE.test(file.filename);
      let content = '(skipped: binary or too large)';
      if (isText && file.size <= MAX_ATTACHMENT_BYTES) {
        const download = await this.request(`/rest/api/3/attachment/content/${encodeURIComponent(file.id)}`);
        content = (await download.text()).slice(0, 3_000);
      }
      attachments.push({ filename: file.filename, content });
    }

    return {
      key,
      url: `${this.config.baseUrl.replace(/\/$/, '')}/browse/${key}`,
      summary: fields.summary ?? '',
      description: adfToText(fields.description).trim(),
      issueType: fields.issuetype?.name ?? 'Task',
      priority: fields.priority?.name ?? 'None',
      assigneeId: fields.assignee?.accountId ?? null,
      comments: (fields.comment?.comments ?? []).map((comment: any) => ({
        author: comment.author?.displayName ?? 'Unknown',
        authorId: comment.author?.accountId ?? '',
        body: adfToText(comment.body).trim(),
      })),
      attachments,
    };
  }

  async myAccountId(): Promise<string> {
    const response = await this.request('/rest/api/3/myself');
    return ((await response.json()) as { accountId: string }).accountId;
  }

  async comment(key: string, blocks: Block[]): Promise<void> {
    await this.request(`/rest/api/3/issue/${encodeURIComponent(key)}/comment`, {
      method: 'POST',
      body: JSON.stringify({ body: toAdf([{ text: AGENT_MARK }, ...blocks]) }),
    });
  }

  /** Moves the issue to a status by name. Returns false if the workflow does not allow it. */
  async transition(key: string, statusName: string): Promise<boolean> {
    const path = `/rest/api/3/issue/${encodeURIComponent(key)}/transitions`;
    const response = await this.request(path);
    const { transitions } = (await response.json()) as {
      transitions: { id: string; name: string; to: { name: string } }[];
    };
    const wanted = statusName.toLowerCase();
    const match =
      transitions.find((t) => t.to.name.toLowerCase() === wanted) ??
      transitions.find((t) => t.name.toLowerCase() === wanted);
    if (!match) return false;
    await this.request(path, { method: 'POST', body: JSON.stringify({ transition: { id: match.id } }) });
    return true;
  }
}
