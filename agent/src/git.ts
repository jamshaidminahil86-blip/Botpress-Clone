// Git operations and pull request creation.
import { exec } from './sandbox.ts';

export interface GitConfig {
  dir: string;
  repo: string; // owner/name
  token: string;
  baseBranch: string;
}

export class GitRepo {
  private config: GitConfig;

  constructor(config: GitConfig) {
    this.config = config;
  }

  private async git(...args: string[]): Promise<string> {
    // Hooks are disabled, and the token is passed per command so it is never stored on disk.
    const auth = Buffer.from(`x-access-token:${this.config.token}`).toString('base64');
    const { code, output } = await exec(
      'git',
      [
        '-c', 'core.hooksPath=/dev/null',
        '-c', `http.https://github.com/.extraheader=AUTHORIZATION: basic ${auth}`,
        ...args,
      ],
      { cwd: this.config.dir },
    );
    if (code !== 0) throw new Error(`git ${args[0]} failed: ${output.slice(-500)}`);
    return output;
  }

  async remoteBranchExists(branch: string): Promise<boolean> {
    return (await this.git('ls-remote', '--heads', 'origin', `refs/heads/${branch}`)).includes(branch);
  }

  async createBranch(branch: string): Promise<void> {
    await this.git('checkout', '-b', branch);
  }

  async changedFiles(): Promise<string[]> {
    await this.git('add', '-A');
    return (await this.git('diff', '--cached', '--name-only')).split('\n').filter(Boolean);
  }

  async commitAndPush(branch: string, message: string): Promise<void> {
    await this.git(
      '-c', 'user.name=jira-ai-agent',
      '-c', 'user.email=jira-ai-agent@users.noreply.github.com',
      'commit', '-m', message,
    );
    // No --force: the agent must never overwrite anyone's work.
    await this.git('push', 'origin', `HEAD:refs/heads/${branch}`);
  }

  private async api(path: string, init: RequestInit = {}): Promise<any> {
    const response = await fetch(`https://api.github.com/repos/${this.config.repo}${path}`, {
      ...init,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${this.config.token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'jira-ai-agent',
      },
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      throw new Error(`GitHub ${init.method ?? 'GET'} ${path} failed: ${response.status} ${(await response.text()).slice(0, 300)}`);
    }
    return response.json();
  }

  async findOpenPullRequest(branch: string): Promise<string | null> {
    const owner = this.config.repo.split('/')[0];
    const pulls = await this.api(`/pulls?state=open&head=${encodeURIComponent(`${owner}:${branch}`)}`);
    return pulls[0]?.html_url ?? null;
  }

  async openPullRequest(branch: string, title: string, body: string): Promise<string> {
    const pull = await this.api('/pulls', {
      method: 'POST',
      body: JSON.stringify({ title, body, head: branch, base: this.config.baseBranch }),
    });
    return pull.html_url;
  }
}
