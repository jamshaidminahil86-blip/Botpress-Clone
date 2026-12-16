// Groq chat completions (OpenAI-compatible) with retry on rate limits.

export interface ToolCall {
  id: string;
  type: 'function';
  function: { name: string; arguments: string };
}

export interface Message {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string | null;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
}

export interface ToolDefinition {
  type: 'function';
  function: { name: string; description: string; parameters: Record<string, unknown> };
}

export interface Completion {
  message: Message;
  finishReason: string;
  totalTokens: number;
}

export type Llm = (messages: Message[], tools: ToolDefinition[], forceTool?: string) => Promise<Completion>;

/** The model produced a malformed tool call. The loop can ask it to try again. */
export class ToolFormatError extends Error {}

export function createGroq(options: { apiKey: string; model: string; maxCompletionTokens: number }): Llm {
  return async (messages, tools, forceTool) => {
    const body = JSON.stringify({
      model: options.model,
      messages,
      tools,
      tool_choice: forceTool ? { type: 'function', function: { name: forceTool } } : 'auto',
      max_completion_tokens: options.maxCompletionTokens,
      temperature: 0.2,
      ...(options.model.startsWith('openai/gpt-oss') && { include_reasoning: false, reasoning_effort: 'medium' }),
    });

    for (let attempt = 1; ; attempt++) {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${options.apiKey}`, 'Content-Type': 'application/json' },
        body,
        signal: AbortSignal.timeout(120_000),
      });

      if (response.ok) {
        const data = (await response.json()) as any;
        const choice = data.choices[0];
        return {
          message: {
            role: 'assistant',
            content: choice.message.content ?? null,
            ...(choice.message.tool_calls?.length && { tool_calls: choice.message.tool_calls }),
          },
          finishReason: choice.finish_reason,
          totalTokens: data.usage?.total_tokens ?? 0,
        };
      }

      const detail = (await response.text()).slice(0, 500);
      if (response.status === 400 && detail.includes('tool_use_failed')) throw new ToolFormatError(detail);
      const retryable = response.status === 429 || response.status >= 500;
      const wait = Number(response.headers.get('retry-after')) || 2 ** attempt;
      // A long retry-after means a daily limit, which is not worth waiting for.
      if (!retryable || attempt >= 6 || wait > 90) {
        throw new Error(`Groq request failed: ${response.status} ${detail}`);
      }
      await new Promise((resolve) => setTimeout(resolve, wait * 1000));
    }
  };
}
