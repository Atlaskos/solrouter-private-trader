#!/usr/bin/env node
import 'dotenv/config';
import { PrivateAgent } from './agent.js';
import { analyzeToken, printReport, printPrivacyComparison } from './analysis.js';
import { EncryptionMode } from './types.js';

// ── CLI ──

function usage(): void {
  console.log(`
  solrouter-private-trader — Encrypted AI trading analysis

  USAGE
    npx solrouter-private-trader <token> [options]

  ARGUMENTS
    <token>       Solana token address or symbol (e.g. SOL, JUP, BONK,
                  or a mint address like So11111111111111111111111111111112)

  OPTIONS
    --encrypted   Use end-to-end encrypted mode (default)
    --plaintext   Use plaintext mode (for comparison)
    --compare     Show encryption vs plaintext comparison table
    --model <m>   Override model (default: gpt-oss:20b)
    --help        Show this help message

  ENVIRONMENT
    SOLROUTER_API_KEY   Your SolRouter API key (required)
    SOLROUTER_MODEL     Default model override

  EXAMPLES
    npx solrouter-private-trader SOL
    npx solrouter-private-trader JUP --plaintext
    npx solrouter-private-trader BONK --model claude-4.5-sonnet
    npx solrouter-private-trader --compare
  `);
}

function parseArgs(argv: string[]): {
  token: string | null;
  mode: EncryptionMode;
  model: string | undefined;
  compare: boolean;
  help: boolean;
} {
  const args = argv.slice(2);
  let token: string | null = null;
  let mode: EncryptionMode = 'encrypted';
  let model: string | undefined;
  let compare = false;
  let help = false;

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--encrypted':
        mode = 'encrypted';
        break;
      case '--plaintext':
        mode = 'plaintext';
        break;
      case '--compare':
        compare = true;
        break;
      case '--model':
        model = args[++i];
        break;
      case '--help':
      case '-h':
        help = true;
        break;
      default:
        if (!args[i].startsWith('--')) {
          token = args[i];
        }
        break;
    }
  }

  return { token, mode, model, compare, help };
}

async function main(): Promise<void> {
  const { token, mode, model, compare, help } = parseArgs(process.argv);

  if (help) {
    usage();
    process.exit(0);
  }

  if (compare) {
    printPrivacyComparison();
    if (!token) process.exit(0);
  }

  if (!token) {
    console.error('  ❌ Error: Please provide a token address or symbol.\n');
    usage();
    process.exit(1);
  }

  const apiKey = process.env.SOLROUTER_API_KEY;
  if (!apiKey) {
    console.error('  ❌ Error: SOLROUTER_API_KEY not set.');
    console.error('     Copy .env.example to .env and add your key.');
    console.error('     Get a key at https://solrouter.com (wallet connect, no KYC)\n');
    process.exit(1);
  }

  const resolvedModel = model ?? process.env.SOLROUTER_MODEL ?? 'gpt-oss:20b';

  console.log(`\n  🚀 SolRouter Private Trading Agent`);
  console.log(`  ───────────────────────────────────`);
  console.log(`  Token: ${token}`);
  console.log(`  Mode:  ${mode === 'encrypted' ? '🔒 Encrypted' : '🔓 Plaintext'}`);
  console.log(`  Model: ${resolvedModel}\n`);

  const agent = new PrivateAgent({ apiKey, model: resolvedModel });

  console.log('  Running analysis...\n');
  const report = await analyzeToken(agent, token, mode);
  printReport(report);
}

main().catch((err) => {
  console.error('\n  ❌ Fatal error:', err instanceof Error ? err.message : err);
  process.exit(1);
});
