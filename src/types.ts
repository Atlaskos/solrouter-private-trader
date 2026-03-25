// ── SolRouter SDK types ──

export interface SolRouterConfig {
  apiKey: string;
  model?: string;
}

export interface AgentResponse {
  success: boolean;
  reply: string;
  toolCalls?: ToolCall[];
  iterations?: number;
  skillGraph?: {
    nodesTraversed: string[];
    relevanceScore: number;
  };
}

export interface ToolCall {
  tool: string;
  args: Record<string, unknown>;
}

// ── Analysis types ──

export interface TokenAnalysis {
  token: string;
  timestamp: string;
  priceData: string;
  liquidityAnalysis: string;
  tradingSignals: string;
  whaleActivity: string;
  summary: string;
}

export interface AnalysisSection {
  title: string;
  prompt: string;
  useTools: boolean;
}

export type EncryptionMode = 'encrypted' | 'plaintext';

export interface TradeReport {
  mode: EncryptionMode;
  analysis: TokenAnalysis;
  metadata: {
    model: string;
    totalIterations: number;
    skillNodes: string[];
  };
}
