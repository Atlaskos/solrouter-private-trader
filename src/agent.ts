import { SolRouter } from '@solrouter/sdk';
import { SolRouterConfig, AgentResponse } from './types.js';

/**
 * Wrapper around SolRouter SDK that exposes both encrypted chat
 * and the Agent API (tool-augmented) endpoints.
 */
export class PrivateAgent {
  private client: SolRouter;
  private apiKey: string;
  private model: string;

  constructor(config: SolRouterConfig) {
    this.client = new SolRouter({ apiKey: config.apiKey });
    this.apiKey = config.apiKey;
    this.model = config.model ?? 'gpt-oss:20b';
  }

  // ── Encrypted SDK chat (client-side Arcium encryption) ──

  /**
   * Send an encrypted query through SolRouter.
   * The prompt is encrypted client-side via Arcium RescueCipher (X25519)
   * before it ever leaves the machine. The backend never sees plaintext.
   */
  async encryptedChat(prompt: string): Promise<string> {
    const response = await this.client.chat(prompt);
    return response.message;
  }

  // ── Agent API (tool-augmented, multi-step reasoning) ──

  /**
   * Call the SolRouter Agent API with useTools:true.
   * The agent can invoke built-in tools like token_price, web_search,
   * solana_balance, etc. to gather live on-chain and market data.
   */
  async agentQuery(prompt: string, useTools = true): Promise<AgentResponse> {
    const response = await fetch('https://api.solrouter.com/agent', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        model: this.model,
        useTools,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Agent API error (${response.status}): ${text}`);
    }

    return response.json() as Promise<AgentResponse>;
  }

  getModel(): string {
    return this.model;
  }
}
