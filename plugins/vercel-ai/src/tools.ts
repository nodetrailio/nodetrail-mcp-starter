export const NODETRAIL_ACTIONS = [
  { id: "pre_trade",    name: "nodetrail_pre_trade",    label: "Pre-Trade Check",  priceUsd: "0.05" },
  { id: "firewall",     name: "nodetrail_firewall",     label: "Firewall Check",   priceUsd: "0.03" },
  { id: "trio_scan",    name: "nodetrail_trio_scan",    label: "Trio Scan",        priceUsd: "0.05" },
  { id: "token_scan",   name: "nodetrail_token_scan",   label: "Token Scan",       priceUsd: "0.01" },
  { id: "wallet_scan",  name: "nodetrail_wallet_scan",  label: "Wallet Scan",      priceUsd: "0.02" },
  { id: "dev_scan",     name: "nodetrail_dev_scan",     label: "Dev Scan",         priceUsd: "0.03" },
  { id: "drift",        name: "nodetrail_drift_check",  label: "Drift Check",      priceUsd: "0.01" },
  { id: "fee_trail",    name: "nodetrail_fee_trail",    label: "Fee-Trail",        priceUsd: "0.05" },
  { id: "launch_block", name: "nodetrail_launch_block", label: "Launch-Block",     priceUsd: "0.02" },
  { id: "payee_check",  name: "nodetrail_payee_check",  label: "Payee-Check",      priceUsd: "0.02" },
  { id: "info",         name: "nodetrail_info",         label: "Info",             priceUsd: "0" },
  { id: "swap_preflight", name: "nodetrail_swap_preflight", label: "Swap Preflight", priceUsd: "0.05",
    description: "Preflight check plus a link to finish on nodetrail.io. Runs the pre-trade check first. Never signs, never submits a trade." },
] as const;
export type NodetrailActionId = (typeof NODETRAIL_ACTIONS)[number]["id"];

/** Dispatch one action id to the shared core client. */
export async function dispatch(client: any, id: string, input: Record<string, any>): Promise<unknown> {
  switch (id) {
    case "pre_trade": return client.preTrade(input);
    case "firewall": return client.firewall(input);
    case "trio_scan": return client.trioScan(input);
    case "token_scan": return client.tokenScan(input);
    case "wallet_scan": return client.walletScan(input);
    case "dev_scan": return client.devScan(input);
    case "drift": return client.driftCheck(input);
    case "fee_trail": return client.feeTrail(input);
    case "launch_block": return client.launchBlock(input);
    case "payee_check": return client.payeeCheck(input);
    case "info": return client.info();
    case "swap_preflight": return client.swapPreflight(input);
    default: throw new Error("Unknown Nodetrail action: " + id);
  }
}
