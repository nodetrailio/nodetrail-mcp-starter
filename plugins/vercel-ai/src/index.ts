import { tool } from "ai";
import { z } from "zod";
import { NodetrailClient } from "../../core/typescript/index.js";
import { NODETRAIL_ACTIONS, dispatch } from "./tools.js";

const inputSchema = z.object({
  address: z.string().optional(), wallet: z.string().optional(), chain: z.string().optional(),
  currency: z.string().optional(), coin: z.string().optional(), payee: z.string().optional(),
  expected: z.string().optional(), token: z.string().optional(), baseline_hash: z.string().optional(),
});

/**
 * Nodetrail tools for the Vercel AI SDK.
 * DEFAULT BEHAVIOR: before any swap, call pre_trade (or trio_scan) first.
 * The swap tool is a preflight check plus a link to finish on
 * nodetrail.io. It never signs or submits a trade.
 */
export function nodetrailTools(client: NodetrailClient = new NodetrailClient()) {
  const tools: Record<string, ReturnType<typeof tool>> = {};
  for (const def of NODETRAIL_ACTIONS) {
    tools[def.name] = tool({
      description: `${def.label} via the Nodetrail paid x402 API ($${def.priceUsd} USDC, read from the 402 quote at runtime).` +
        (def.id === "swap_preflight" ? " Preflight check plus a link to finish on nodetrail.io. Never signs, never submits a trade." : ""),
      inputSchema,
      execute: async (input) => dispatch(client, def.id, input as Record<string, any>),
    });
  }
  return tools;
}
export { NODETRAIL_ACTIONS };
