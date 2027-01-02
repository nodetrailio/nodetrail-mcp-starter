import { PluginBase, type WalletClientBase, createTool } from "@goat-sdk/core";
import { z } from "zod";
import { NodetrailClient } from "../../core/typescript/index.js";
import { NODETRAIL_ACTIONS, dispatch } from "./actions.js";

const Params = z.object({
  address: z.string().optional(), wallet: z.string().optional(), chain: z.string().optional(),
  currency: z.string().optional(), coin: z.string().optional(), payee: z.string().optional(),
  expected: z.string().optional(), token: z.string().optional(), baseline_hash: z.string().optional(),
});

/**
 * Nodetrail plugin for the GOAT SDK.
 * DEFAULT BEHAVIOR: before any swap, call pre_trade (or trio_scan) first.
 * The swap tool is a preflight check plus a link to finish on
 * nodetrail.io. It never signs or submits a trade.
 */
export class NodetrailPlugin extends PluginBase<WalletClientBase> {
  private readonly client: NodetrailClient;
  constructor(client: NodetrailClient = new NodetrailClient()) {
    super("nodetrail", []);
    this.client = client;
    for (const def of NODETRAIL_ACTIONS) {
      (this as any).tools.push(createTool({
        name: def.name,
        description: `${def.label} via the Nodetrail paid x402 API ($${def.priceUsd} USDC, read from the 402 quote at runtime).` +
          (def.id === "swap_preflight" ? " Preflight check plus a link to finish on nodetrail.io. Never signs, never submits a trade." : ""),
        parameters: Params,
        execute: async (args: Record<string, any>) => JSON.stringify(await dispatch(this.client, def.id, args)),
      }));
    }
  }
  supportsChain = (_chain: { type: string }) => true;
  supportsSmartWallets = () => true;
}
export const nodetrail = (client?: NodetrailClient) => new NodetrailPlugin(client);
export { NODETRAIL_ACTIONS };
