import type { Action, IAgentRuntime, Memory, State, HandlerCallback, Plugin } from "@elizaos/core";
import { NodetrailClient } from "../../core/typescript/index.js";
import { NODETRAIL_ACTIONS, dispatch } from "./actions.js";

const client = new NodetrailClient();

/** Build one ElizaOS Action per Nodetrail tool, all on the shared core. */
function toAction(def: (typeof NODETRAIL_ACTIONS)[number]): Action {
  return {
    name: def.name.toUpperCase(),
    description: `${def.label} via the Nodetrail paid x402 API ($${def.priceUsd} USDC, read from the 402 quote at runtime). ` +
      (def.id === "swap_preflight" ? "Preflight check plus a link to finish on nodetrail.io. Never signs, never submits a trade." : ""),
    similes: [def.name],
    validate: async () => true,
    handler: async (_runtime: IAgentRuntime, message: Memory, _state?: State, options: Record<string, any> = {}, callback?: HandlerCallback) => {
      // Callers pass structured params in message.content; see README.
      const input = (message.content ?? {}) as Record<string, any>;
      const result = await dispatch(client, def.id, { ...options, ...input });
      if (callback) await callback({ text: JSON.stringify(result) });
      return true;
    },
    examples: [],
  };
}

/**
 * Nodetrail plugin for ElizaOS.
 * DEFAULT BEHAVIOR: before any swap, run the pre-trade action (or trio
 * scan) first. The swap action is a preflight check plus a link to
 * finish on nodetrail.io. It never signs or submits a trade.
 */
export const nodetrailPlugin: Plugin = {
  name: "plugin-nodetrail",
  description: "Nodetrail paid x402 checks for ElizaOS agents: pre-trade, firewall, trio, token, wallet, dev, drift, fee-trail, launch-block, payee-check and info.",
  actions: NODETRAIL_ACTIONS.map(toAction),
  providers: [], evaluators: [], services: [],
};
export default nodetrailPlugin;
export { NODETRAIL_ACTIONS };
