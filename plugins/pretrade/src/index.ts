/**
 * One-line Nodetrail pre-trade check for bots.
 *
 *   import { createNodetrail } from "@nodetrail/pretrade";
 *   const nodetrail = createNodetrail({ signer });
 *   const check = await nodetrail.preTrade({ token, wallet });
 *
 * The payment flow is the shared core client's, unchanged: call the route,
 * read the HTTP 402 PAYMENT-REQUIRED quote, ask the caller's signer to sign
 * it, retry once with the PAYMENT-SIGNATURE header. The amount and the
 * pay-to address always come from the quote at runtime. This wrapper never
 * stores a key, never holds funds, and never signs or submits a trade: the
 * swap surface stays a preflight check plus a link to finish on
 * nodetrail.io, exactly as in the core client.
 */
import { NodetrailClient, type NodetrailClientOptions, type PaymentSigner } from "../../core/typescript/index.js";

export type { NodetrailClientOptions, PaymentSigner };

export interface PreTradeParams {
  /** Token mint or contract address to check. */
  token: string;
  /** The receiving address the payee check reads. */
  payee?: string;
  /** Alias of `payee`: the receiving wallet you are about to pay. */
  wallet?: string;
  /** Chain id, for example "solana" or "base". Defaults to "solana". */
  chain?: string;
}

export interface TrioPreTradeParams {
  /** Token mint or contract address to check. */
  token: string;
  /** Wallet scanned by the trio leg of the bundle. */
  wallet: string;
  /** The receiving address the payee check reads. */
  payee: string;
  /** Chain id, for example "solana" or "base". Defaults to "solana". */
  chain?: string;
}

export interface PreTradeResult {
  /** True when the API delivered the check (`ok: true` in the result). */
  ok: boolean;
  /** True when the delivered result reports a settled payment. */
  charged: boolean;
  /** The full parsed API result, unchanged. */
  result: Record<string, unknown>;
  /** The result's `audit_receipt` object, or null when the route returned none. */
  receipt: Record<string, unknown> | null;
}

function shape(raw: unknown): PreTradeResult {
  const r = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const receipt =
    r["audit_receipt"] && typeof r["audit_receipt"] === "object"
      ? (r["audit_receipt"] as Record<string, unknown>)
      : null;
  return {
    ok: r["ok"] === true,
    charged: r["paid"] === true || r["charged"] === true,
    result: r,
    receipt,
  };
}

export interface NodetrailPreTrade {
  /** Pre-Trade Bundle, $0.05 per delivered call (price read from the 402 quote). */
  preTrade(p: PreTradeParams): Promise<PreTradeResult>;
  /** Trio + Pre-Trade Bundle, $0.08 per delivered call (price read from the 402 quote). */
  trioPreTrade(p: TrioPreTradeParams): Promise<PreTradeResult>;
}

/** Create a pre-trade client around your signer (or a pre-wrapped fetch). */
export function createNodetrail(opts: NodetrailClientOptions = {}): NodetrailPreTrade {
  const client = new NodetrailClient(opts);
  return {
    async preTrade(p: PreTradeParams): Promise<PreTradeResult> {
      const payee = p.payee ?? p.wallet;
      if (!payee) {
        throw new Error("preTrade needs the receiving address: pass payee, or wallet as its alias.");
      }
      return shape(await client.preTrade({ address: p.token, chain: p.chain ?? "solana", payee }));
    },
    async trioPreTrade(p: TrioPreTradeParams): Promise<PreTradeResult> {
      return shape(
        await client.trioPreTrade({
          address: p.token,
          wallet: p.wallet,
          chain: p.chain ?? "solana",
          payee: p.payee,
        }),
      );
    },
  };
}

/** Shared instance for the one-line form: configure once, then call anywhere. */
let shared: NodetrailPreTrade | undefined;

export function configureNodetrail(opts: NodetrailClientOptions): NodetrailPreTrade {
  shared = createNodetrail(opts);
  return shared;
}

export function preTrade(p: PreTradeParams): Promise<PreTradeResult> {
  return (shared ??= createNodetrail()).preTrade(p);
}

export function trioPreTrade(p: TrioPreTradeParams): Promise<PreTradeResult> {
  return (shared ??= createNodetrail()).trioPreTrade(p);
}
