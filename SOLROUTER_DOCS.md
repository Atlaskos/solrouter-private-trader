# SolRouter SDK Documentation

## What is SolRouter
The first cryptographically private AI infrastructure layer. Prompts are encrypted client-side using Arcium RescueCipher (X25519 key exchange), routed through backend that cannot decrypt, processed in AWS Nitro TEE, response encrypted back.

## SDK Installation
```bash
npm install @solrouter/sdk@latest
```

## SDK Usage
```javascript
import { SolRouter } from '@solrouter/sdk';

const client = new SolRouter({
  apiKey: 'sk_solrouter_...'
});

// Encrypted by default — backend never sees your prompt
const response = await client.chat('What are the risks of this DeFi protocol?');
console.log(response.message);
```

## Features
- Arcium RescueCipher encryption (X25519 key exchange)
- Multi-model support (Nosana, Claude, Gemini, GPT)
- Encrypted + plaintext modes
- Balance and usage tracking

## Agent API
```bash
curl -X POST "https://api.solrouter.com/agent" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Compare Marginfi vs Kamino lending on Solana",
    "model": "gpt-oss:20b",
    "useTools": true
  }'
```

Response:
```json
{
  "success": true,
  "reply": "## Marginfi vs Kamino Lending Comparison\n\n...",
  "toolCalls": [
    { "tool": "web_search", "args": { "query": "Marginfi vs Kamino lending Solana" } },
    { "tool": "token_price", "args": { "token": "MNDE" } }
  ],
  "iterations": 4,
  "skillGraph": {
    "nodesTraversed": ["defi-analysis", "liquidity-risk", "comparative-analysis"],
    "relevanceScore": 0.72
  }
}
```

## Built-in Agent Tools
| Tool | Description |
|------|-------------|
| web_search | Search via Brave Search API |
| scrape_url | Extract content from any URL |
| crawl_url | Crawl websites via Cloudflare Browser Rendering |
| solana_balance | Check SOL and SPL token balances |
| token_price | Real-time price, volume, liquidity via DexScreener + Jupiter |
| swap_quote | DEX swap quotes from Jupiter aggregator |
| trending_tokens | Trending/boosted tokens from DexScreener |
| deepwiki | AI-powered GitHub repo research via DeepWiki |

## Models Available
- Nosana: gpt-oss:20b (decentralized GPU)
- OpenAI: GPT-5, GPT-4o, GPT-4o Mini
- Anthropic: Claude 4.5 Sonnet, Claude 3.5 Haiku

## MCP Server
```json
{
  "mcpServers": {
    "solrouter": {
      "command": "npx",
      "args": ["@solrouter/mcp-server"],
      "env": {
        "SOLROUTER_API_KEY": "sk_solrouter_..."
      }
    }
  }
}
```

MCP Tools: private_research, encrypted_chat, private_token_analysis, private_wallet_audit, list_models, account_balance

## Auth
No email, no credit card, no KYC. Connect Solana wallet → get API key → build.

## SERV Reasoning
Structured Execution via Reasoning Virtualization - deterministic guided reasoning instead of freeform LLM decisions. 79.7% lower token cost, 35% lower latency.

## Skill Graphs
14 base knowledge nodes: DeFi, market analysis, whale tracking, wallet analysis, privacy/encryption, Solana ecosystem, etc.
