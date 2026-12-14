import { UserError } from "../errors";

export interface ToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}

export interface Message {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
}

export interface Tool {
  type: "function";
  function: { name: string; description: string; parameters: object };
}

export type Complete = (messages: Message[], tools: Tool[], signal?: AbortSignal) => Promise<Message>;

export function openRouter(apiKey: string, model: string): Complete {
  return async (messages, tools, signal) => {
    for (let attempt = 0; ; attempt++) {
      const timeout = AbortSignal.timeout(60_000);
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "X-Title": "When Will I Switch?",
        },
        body: JSON.stringify({
          model,
          messages,
          tools,
          max_tokens: 4000,
          // Resumes are personal: only use providers that don't keep or train on prompts.
          provider: { data_collection: "deny" },
        }),
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      });

      if (response.ok) {
        const data = (await response.json()) as { choices?: { message: Message }[] };
        const message = data.choices?.[0]?.message;
        if (!message) throw new UserError("The oracle returned nothing. Try again.");
        return message;
      }

      const retryable = response.status === 429 || response.status >= 500;
      if (retryable && attempt < 2) {
        await Bun.sleep(1000 * 2 ** attempt);
        continue;
      }

      console.error(`OpenRouter ${response.status}: ${(await response.text()).slice(0, 500)}`);
      if (response.status === 401) throw new UserError("The server's OpenRouter key was rejected.");
      if (response.status === 402) throw new UserError("The server's OpenRouter account is out of credits.");
      throw new UserError("The oracle is busy. Try again in a minute.");
    }
  };
}
