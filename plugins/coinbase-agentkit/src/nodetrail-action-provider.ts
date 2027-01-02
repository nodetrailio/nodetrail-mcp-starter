import { ActionProvider, CreateAction, Network, WalletProvider } from "@coinbase/agentkit";
import { z } from "zod";
import { NodetrailClient } from "../../core/typescript/index.js";
import { NODETRAIL_ACTIONS, dispatch } from "./actions.js";

const Args = z.object({
  address: z.string().optional(), wallet: z.string().optional(), chain: z.string().optional(),
  currency: z.string().optional(), coin: z.string().optional(), payee: z.string().optional(),
  expected: z.string().optional(), token: z.string().optional(), baseline_hash: z.string().optional(),
});

/**
 * Nodetrail action provider for Coinbase AgentKit.
 * DEFAULT BEHAVIOR: before any swap, call pre_trade (or trio_scan) first.
 * The swap action is a preflight check plus a link to finish on
 * nodetrail.io. It never signs a transaction and never submits a trade.
 * Payment: the x402 quote is read at runtime; the wallet comes from the
 * caller's AgentKit wallet provider / environment, never stored here.
 */
export class NodetrailActionProvider extends ActionProvider<WalletProvider> {
  private readonly client: NodetrailClient;
  constructor(client: NodetrailClient = new NodetrailClient()) { super("nodetrail", []); this.client = client; }

  @CreateAction({ name: "nodetrail_pre_trade", description: "Pre-trade check ($0.05 USDC via x402): token scan + firewall + payee check in one payment. Run this before any swap.", schema: Args })
  async preTrade(_wallet: WalletProvider, args: z.infer<typeof Args>): Promise<string> { return JSON.stringify(await dispatch(this.client, "pre_trade", args)); }

  @CreateAction({ name: "nodetrail_firewall", description: "Firewall check ($0.03 USDC via x402): token facts, metadata firewall result, drift baseline.", schema: Args })
  async firewall(_wallet: WalletProvider, args: z.infer<typeof Args>): Promise<string> { return JSON.stringify(await dispatch(this.client, "firewall", args)); }

  @CreateAction({ name: "nodetrail_trio_scan", description: "Trio scan ($0.05 USDC via x402): token + wallet + deep scan in one payment.", schema: Args })
  async trioScan(_wallet: WalletProvider, args: z.infer<typeof Args>): Promise<string> { return JSON.stringify(await dispatch(this.client, "trio_scan", args)); }

  @CreateAction({ name: "nodetrail_token_scan", description: "Token scan ($0.01 USDC via x402).", schema: Args })
  async tokenScan(_wallet: WalletProvider, args: z.infer<typeof Args>): Promise<string> { return JSON.stringify(await dispatch(this.client, "token_scan", args)); }

  @CreateAction({ name: "nodetrail_wallet_scan", description: "Wallet scan ($0.02 USDC via x402).", schema: Args })
  async walletScan(_wallet: WalletProvider, args: z.infer<typeof Args>): Promise<string> { return JSON.stringify(await dispatch(this.client, "wallet_scan", args)); }

  @CreateAction({ name: "nodetrail_dev_scan", description: "Dev scan ($0.03 USDC via x402): deep scan with deployer history.", schema: Args })
  async devScan(_wallet: WalletProvider, args: z.infer<typeof Args>): Promise<string> { return JSON.stringify(await dispatch(this.client, "dev_scan", args)); }

  @CreateAction({ name: "nodetrail_drift_check", description: "Drift check ($0.01 USDC via x402) against a baseline_hash from an earlier firewall or drift result.", schema: Args })
  async driftCheck(_wallet: WalletProvider, args: z.infer<typeof Args>): Promise<string> { return JSON.stringify(await dispatch(this.client, "drift", args)); }

  @CreateAction({ name: "nodetrail_fee_trail", description: "Fee-trail ($0.05 USDC via x402) for a Solana launchpad coin or creator wallet.", schema: Args })
  async feeTrail(_wallet: WalletProvider, args: z.infer<typeof Args>): Promise<string> { return JSON.stringify(await dispatch(this.client, "fee_trail", args)); }

  @CreateAction({ name: "nodetrail_launch_block", description: "Launch-block ($0.02 USDC via x402): creation-slot buyers and supply for a Solana launchpad coin.", schema: Args })
  async launchBlock(_wallet: WalletProvider, args: z.infer<typeof Args>): Promise<string> { return JSON.stringify(await dispatch(this.client, "launch_block", args)); }

  @CreateAction({ name: "nodetrail_payee_check", description: "Payee-check ($0.02 USDC via x402, $0.03 with token=): facts about a receiving address before you pay it.", schema: Args })
  async payeeCheck(_wallet: WalletProvider, args: z.infer<typeof Args>): Promise<string> { return JSON.stringify(await dispatch(this.client, "payee_check", args)); }

  @CreateAction({ name: "nodetrail_info", description: "Nodetrail x402 info: prices, networks, status. No charge.", schema: Args })
  async info(_wallet: WalletProvider, args: z.infer<typeof Args>): Promise<string> { return JSON.stringify(await dispatch(this.client, "info", args)); }

  @CreateAction({ name: "nodetrail_swap_preflight", description: "Swap preflight: runs the pre-trade check first, then returns a link to finish on nodetrail.io. Preflight check plus a link only. Never signs, never submits a trade.", schema: Args })
  async swapPreflight(_wallet: WalletProvider, args: z.infer<typeof Args>): Promise<string> { return JSON.stringify(await dispatch(this.client, "swap_preflight", args)); }

  supportsNetwork = (_network: Network): boolean => true;
}
export const nodetrailActionProvider = (client?: NodetrailClient) => new NodetrailActionProvider(client);
export { NODETRAIL_ACTIONS };
