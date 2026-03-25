import { PrivateAgent } from './agent.js';
import { TokenAnalysis, TradeReport, AnalysisSection, EncryptionMode } from './types.js';

// Each section maps to a focused prompt that the agent resolves with tools.
function buildSections(token: string): AnalysisSection[] {
  return [
    {
      title: 'Price & Market Data',
      prompt: `Get the current price, 24h volume, market cap, and liquidity data for the Solana token: ${token}. Include price change percentages. Use the token_price tool.`,
      useTools: true,
    },
    {
      title: 'Liquidity & Risk Assessment',
      prompt: `Analyze the risk profile of the Solana token ${token}. Consider: liquidity depth, holder concentration, contract risks, rug-pull indicators, and historical volatility. Rate the overall risk from 1-10.`,
      useTools: true,
    },
    {
      title: 'Trading Signals',
      prompt: `Generate trading signals for the Solana token ${token}. Include: recommended entry price zone, stop-loss level, take-profit targets (TP1, TP2, TP3), position sizing suggestion (% of portfolio), and timeframe. Base this on current market data and technical analysis.`,
      useTools: true,
    },
    {
      title: 'Whale Activity',
      prompt: `Track and analyze recent whale wallet activity for the Solana token ${token}. Look for large buys/sells, accumulation patterns, and notable wallet movements in the last 24-48 hours.`,
      useTools: true,
    },
  ];
}

/**
 * Run a full token analysis in the specified encryption mode.
 * Each section fires a separate Agent API call with tools enabled
 * so the agent can pull live on-chain data for every dimension.
 */
export async function analyzeToken(
  agent: PrivateAgent,
  token: string,
  mode: EncryptionMode
): Promise<TradeReport> {
  const sections = buildSections(token);
  const results: string[] = [];
  let totalIterations = 0;
  const allSkillNodes: string[] = [];

  for (const section of sections) {
    process.stdout.write(`  ⏳ ${section.title}...`);

    try {
      if (mode === 'encrypted') {
        // Use SDK encrypted chat — prompt is encrypted client-side
        const reply = await agent.encryptedChat(section.prompt);
        results.push(reply);
      } else {
        // Use Agent API with tools for richer analysis
        const response = await agent.agentQuery(section.prompt, section.useTools);
        results.push(response.reply);
        totalIterations += response.iterations ?? 0;
        if (response.skillGraph) {
          allSkillNodes.push(...response.skillGraph.nodesTraversed);
        }
      }
      console.log(' ✅');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      results.push(`[Error fetching ${section.title}: ${msg}]`);
      console.log(' ❌');
    }
  }

  // Final summary via encrypted chat
  process.stdout.write('  ⏳ Generating summary...');
  let summary: string;
  try {
    summary = await agent.encryptedChat(
      `Based on the following analysis sections for ${token}, provide a concise 3-sentence trading summary with a clear BUY/SELL/HOLD recommendation:\n\n` +
      sections.map((s, i) => `## ${s.title}\n${results[i]}`).join('\n\n')
    );
    console.log(' ✅');
  } catch {
    summary = 'Unable to generate summary — see individual sections above.';
    console.log(' ❌');
  }

  const analysis: TokenAnalysis = {
    token,
    timestamp: new Date().toISOString(),
    priceData: results[0],
    liquidityAnalysis: results[1],
    tradingSignals: results[2],
    whaleActivity: results[3],
    summary,
  };

  return {
    mode,
    analysis,
    metadata: {
      model: agent.getModel(),
      totalIterations,
      skillNodes: [...new Set(allSkillNodes)],
    },
  };
}

// ── Pretty-print the report ──

export function printReport(report: TradeReport): void {
  const { analysis, mode, metadata } = report;
  const divider = '═'.repeat(60);
  const thin = '─'.repeat(60);

  console.log(`\n${divider}`);
  console.log(`  SOLROUTER PRIVATE TRADING REPORT`);
  console.log(`  Token: ${analysis.token}`);
  console.log(`  Time:  ${analysis.timestamp}`);
  console.log(`  Mode:  ${mode === 'encrypted' ? '🔒 ENCRYPTED (Arcium E2E)' : '🔓 PLAINTEXT'}`);
  console.log(`  Model: ${metadata.model}`);
  console.log(divider);

  const sectionData: [string, string][] = [
    ['📊 PRICE & MARKET DATA', analysis.priceData],
    ['🛡️  RISK ASSESSMENT', analysis.liquidityAnalysis],
    ['📈 TRADING SIGNALS', analysis.tradingSignals],
    ['🐋 WHALE ACTIVITY', analysis.whaleActivity],
  ];

  for (const [header, body] of sectionData) {
    console.log(`\n${thin}`);
    console.log(`  ${header}`);
    console.log(thin);
    console.log(body);
  }

  console.log(`\n${divider}`);
  console.log('  💡 SUMMARY & RECOMMENDATION');
  console.log(divider);
  console.log(analysis.summary);

  if (metadata.skillNodes.length > 0) {
    console.log(`\n  Skill nodes: ${metadata.skillNodes.join(' → ')}`);
  }
  if (metadata.totalIterations > 0) {
    console.log(`  Agent iterations: ${metadata.totalIterations}`);
  }

  console.log(`\n${divider}`);

  if (mode === 'encrypted') {
    console.log('  🔒 All queries were end-to-end encrypted via Arcium RescueCipher.');
    console.log('     SolRouter backend never saw your prompts or token of interest.');
  } else {
    console.log('  ⚠️  Queries were sent in plaintext. Your trading intent is visible');
    console.log('     to the API provider. Consider using encrypted mode (--encrypted).');
  }

  console.log(divider + '\n');
}

/**
 * Show a side-by-side comparison of encrypted vs plaintext modes.
 * Demonstrates why private inference matters for trading.
 */
export function printPrivacyComparison(): void {
  const divider = '═'.repeat(60);

  console.log(`\n${divider}`);
  console.log('  🔐 WHY ENCRYPTED QUERIES MATTER FOR TRADING');
  console.log(divider);
  console.log(`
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

  When you ask a public AI "Should I buy TOKEN_X?", the API
  provider knows your trading intent BEFORE you execute.
  With SolRouter, your query is encrypted client-side using
  Arcium RescueCipher (X25519 key exchange) — the backend
  never sees your prompt. Processing happens inside an
  AWS Nitro TEE enclave.

  Your alpha stays yours.
`);
  console.log(divider + '\n');
}
