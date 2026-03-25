# SolRouter Private Trading Agent

**Your trading alpha, encrypted end-to-end.** A CLI tool that uses [SolRouter](https://solrouter.com)'s encrypted AI infrastructure to analyze Solana tokens — without leaking your trading intent to anyone.

---

## The Problem

Every time you ask ChatGPT "Should I buy TOKEN_X?", the API provider knows your intent **before you trade**. That query is logged, analyzed, and potentially exploitable:

- **Front-running**: Infrastructure providers see what you're researching
- **MEV exposure**: Your intent is visible before your transaction hits the chain
- **Data harvesting**: Your trading patterns become someone else's alpha

## The Solution

SolRouter encrypts your AI queries **client-side** using Arcium RescueCipher (X25519 key exchange). The backend **never sees your plaintext prompt**. Processing happens inside AWS Nitro TEE enclaves. Your alpha stays yours.

This agent wraps SolRouter's SDK and Agent API to deliver full token analysis — price data, risk assessment, trading signals, and whale tracking — all through encrypted inference.

---

## Architecture

```
  You (CLI)                    SolRouter                      TEE Enclave
  ┌──────────┐   Encrypted    ┌──────────────┐   Sealed     ┌──────────────┐
  │          │   Prompt       │              │   Payload    │              │
  │  Token   ├──────────────► │   Cannot     ├────────────► │  AI Model    │
  │  Query   │   X25519 +    │   Decrypt    │              │  (Nosana/    │
  │          │   Arcium       │   Payload    │              │   GPT/Claude)│
  │          │ ◄──────────────┤              │ ◄────────────┤              │
  │  Report  │   Encrypted    │   Routes     │   Encrypted  │  Processes   │
  │          │   Response     │   Only       │   Response   │  in TEE      │
  └──────────┘                └──────────────┘              └──────────────┘

  ┌─────────────────────────────────────────────────────────────────────────┐
  │  Agent API (useTools: true) invokes built-in tools inside the TEE:     │
  │                                                                         │
  │  token_price ──► DexScreener + Jupiter real-time pricing               │
  │  web_search  ──► Brave Search for sentiment & news                     │
  │  solana_balance ► On-chain SPL token balances                          │
  │  swap_quote  ──► Jupiter aggregator DEX quotes                         │
  │  trending_tokens ► DexScreener trending/boosted tokens                 │
  └─────────────────────────────────────────────────────────────────────────┘
```

**Encryption flow:**
1. Your prompt is encrypted locally via Arcium RescueCipher (X25519 key exchange)
2. Ciphertext is sent to SolRouter — the backend **cannot decrypt it**
3. Payload is forwarded to an AWS Nitro TEE enclave
4. The AI model processes your query inside the enclave
5. Response is encrypted inside the TEE and sent back
6. Only your client can decrypt the response

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Get a SolRouter API key

1. Go to [solrouter.com](https://solrouter.com)
2. Connect your Solana wallet (no email, no KYC)
3. Copy your API key

### 3. Configure environment

```bash
cp .env.example .env
# Edit .env and add your API key
```

### 4. Run

```bash
# Development mode (recommended)
npm run dev -- SOL

# Or build and run
npm run build
npm start -- SOL
```

---

## Usage

```bash
# Analyze a token (encrypted by default)
npm run dev -- SOL
npm run dev -- JUP
npm run dev -- BONK

# Use a mint address
npm run dev -- So11111111111111111111111111111112

# Plaintext mode (for comparison — NOT recommended)
npm run dev -- SOL --plaintext

# Show privacy comparison table
npm run dev -- --compare

# Use a different model
npm run dev -- SOL --model claude-4.5-sonnet

# Combine flags
npm run dev -- JUP --encrypted --model gpt-4o
```

---

## Example Output

```
  ════════════════════════════════════════════════════════════
    SOLROUTER PRIVATE TRADING REPORT
    Token: SOL
    Time:  2026-03-25T14:32:01.000Z
    Mode:  🔒 ENCRYPTED (Arcium E2E)
    Model: gpt-oss:20b
  ════════════════════════════════════════════════════════════

  ──────────────────────────────────────────────────────────
    📊 PRICE & MARKET DATA
  ──────────────────────────────────────────────────────────
  Current Price: $187.42
  24h Change: +3.2%
  24h Volume: $2.1B
  Market Cap: $86.4B
  Liquidity (Jupiter): $340M across 12 DEX pools

  ──────────────────────────────────────────────────────────
    🛡️  RISK ASSESSMENT
  ──────────────────────────────────────────────────────────
  Overall Risk Score: 3/10 (Low)
  - Liquidity: Deep across multiple venues ✅
  - Holder concentration: Well-distributed ✅
  - Contract risk: Native asset, no contract risk ✅
  - Volatility: Moderate (30d: ±8.5%)

  ──────────────────────────────────────────────────────────
    📈 TRADING SIGNALS
  ──────────────────────────────────────────────────────────
  Signal: BUY on pullback
  Entry zone: $182 - $185
  Stop-loss: $174 (-5.2%)
  TP1: $195 (+5.4%)  TP2: $210 (+13.5%)  TP3: $230 (+24.3%)
  Position size: 5-8% of portfolio
  Timeframe: Swing (1-2 weeks)

  ──────────────────────────────────────────────────────────
    🐋 WHALE ACTIVITY
  ──────────────────────────────────────────────────────────
  - 3 wallets accumulated 45,000+ SOL in last 24h
  - Net whale flow: +$8.2M (accumulation phase)
  - Largest single buy: 12,500 SOL ($2.34M)
  - No major sell-offs detected

  ════════════════════════════════════════════════════════════
    💡 SUMMARY & RECOMMENDATION
  ════════════════════════════════════════════════════════════
  SOL shows strong accumulation with whale inflows and solid
  liquidity. BUY on dips to $182-185 with tight stop at $174.
  Risk/reward favors longs in current market structure.

  🔒 All queries were end-to-end encrypted via Arcium RescueCipher.
     SolRouter backend never saw your prompts or token of interest.
  ════════════════════════════════════════════════════════════
```

---

## Encrypted vs Plaintext: Why It Matters

```
  ┌─────────────────────┬──────────────┬──────────────┐
  │                     │  🔓 Public   │  🔒 SolRouter│
  ├─────────────────────┼──────────────┼──────────────┤
  │ API sees your query │     YES      │      NO      │
  │ Query logged        │     YES      │      NO      │
  │ Front-running risk  │    HIGH      │     NONE     │
  │ Intent leaked       │     YES      │      NO      │
  │ MEV exposure        │    HIGH      │     NONE     │
  │ Encrypted in transit│  TLS only    │  E2E + TEE   │
  │ Processed in TEE    │      NO      │     YES      │
  └─────────────────────┴──────────────┴──────────────┘
```

Run `npm run dev -- --compare` to see this in your terminal.

---

## How It Works

1. **SDK Encrypted Chat** (`client.chat()`) — Prompts are encrypted client-side using Arcium RescueCipher before leaving your machine. Used for direct analysis queries.

2. **Agent API** (`POST /agent` with `useTools: true`) — Multi-step reasoning agent that can invoke built-in tools (token_price, web_search, solana_balance, etc.) for live on-chain data. Uses SERV (Structured Execution via Reasoning Virtualization) for 79.7% lower token cost.

3. **Skill Graphs** — The agent traverses knowledge nodes (DeFi analysis, whale tracking, market analysis) for structured, deterministic reasoning instead of freeform LLM decisions.

---

## Models

| Model | ID | Notes |
|-------|-----|-------|
| Nosana 20B | `gpt-oss:20b` | Default. Decentralized GPU, lowest cost |
| GPT-4o | `gpt-4o` | OpenAI, highest capability |
| Claude 4.5 Sonnet | `claude-4.5-sonnet` | Anthropic, strong reasoning |
| Claude 3.5 Haiku | `claude-3.5-haiku` | Fast and cheap |

---

## Tech Stack

- **SolRouter SDK** — Encrypted AI inference
- **Arcium RescueCipher** — X25519 key exchange, E2E encryption
- **AWS Nitro TEE** — Trusted execution environment
- **TypeScript** — Type-safe implementation
- **Node.js** — Runtime

---

## Project Structure

```
src/
├── index.ts      # CLI entry point, argument parsing
├── agent.ts      # SolRouter SDK + Agent API wrapper
├── analysis.ts   # Token analysis logic, report formatting
└── types.ts      # TypeScript interfaces
```

---

## Links

- [SolRouter](https://solrouter.com) — Get your API key
- [SolRouter Docs](https://docs.solrouter.com) — Full documentation
- [Arcium](https://arcium.com) — Encryption layer
- [Superteam](https://superteam.fun) — Bounty platform

---

## License

MIT
