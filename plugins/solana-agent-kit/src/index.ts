import { NodetrailClient } from "../../core/typescript/index.js";
import { NODETRAIL_ACTIONS, dispatch } from "./actions.js";

/**
 * Solana Agent Kit plugin shape: an object with `name`, `methods` and
 * `actions`, registered with `agent.use(...)` / the kit's plugin loader.
 * Each method dispatches to the shared Nodetrail core client.
 * DEFAULT BEHAVIOR: before any swap, call pre_trade (or trio_scan) first.
 * The swap method is a preflight check plus a link to finish on
 * nodetrail.io. It never signs or submits a trade.
 */
export function createNodetrailPlugin(client: NodetrailClient = new NodetrailClient()) {
  const methods: Record<string, (input: Record<string, any>) => Promise<unknown>> = {};
  for (const def of NODETRAIL_ACTIONS) methods[def.name] = (input) => dispatch(client, def.id, input ?? {});
  return {
    name: "nodetrail",
    methods,
    actions: NODETRAIL_ACTIONS.map((d) => ({ name: d.name, description: `${d.label} ($${d.priceUsd} USDC via x402).`, similes: [d.name] })),
    initialize: () => {},
  };
}
export const NodetrailPlugin = createNodetrailPlugin();
export default NodetrailPlugin;
export { NODETRAIL_ACTIONS };
