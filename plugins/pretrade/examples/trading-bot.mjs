#!/usr/bin/env node
// Minimal trading-bot skeleton: run the Nodetrail pre-trade check BEFORE
// the swap step, and stop when the check does not pass your own gate.
//
//   node --import ../bootstrap.mjs examples/trading-bot.mjs
//
// (Node 22.6+ with the included bootstrap, or run the sources with tsx.)
//
// This skeleton never executes a swap. The swap step is the core client's
// rule for the whole pack: a preflight check plus a link to finish the
// trade in your own wallet on nodetrail.io. Wire your own execution in
// place of `finishOnNodetrail()` if your bot trades elsewhere; keep the
// gate in front of it.
//
// Payment: pass a signer backed by your wallet's x402 client
// (@x402/fetch or @x402/axios 2.x) where marked below. With no signer the
// bot prints the 402 quote and stops, which is the correct behavior for a
// bot that must never trade unchecked. This script holds no keys.

import { createNodetrail } from "../src/index.ts";

// ---- Bot inputs (edit these) -------------------------------------------
const TOKEN = "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263"; // BONK mint
const CHAIN = "solana";
const RECEIVING_WALLET = "CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM"; // payee to check

// ---- Signer -------------------------------------------------------------
// Replace `undefined` with your signer, for example one built on
// @x402/fetch 2.x for your bot wallet:
//   import { x402Client } from "@x402/fetch"; ... your wallet setup ...
//   const signer = { signPayment: async (quote) => myX402Signer(quote) };
// The amount and pay-to are read from the 402 quote at runtime; nothing
// about the payment is hardcoded here or in the wrapper.
const signer = undefined;

const nodetrail = createNodetrail({ signer });

// ---- The gate -----------------------------------------------------------
// Your bot's own policy, applied to the facts the check returns. The check
// itself is facts only; the decision to proceed is yours.
function gate(check) {
  if (!check.ok) return { go: false, why: "the check was not delivered (nothing was charged)" };
  const level =
    check.result?.results?.quick?.level ?? // bundle section shape
    check.result?.level ?? // single-scan shape
    "Unknown";
  if (level === "High") return { go: false, why: `token scan level is ${level}` };
  return { go: true, why: `token scan level is ${level}` };
}

function finishOnNodetrail() {
  // Preflight only. The trade itself is finished and signed in the
  // trader's own wallet on nodetrail.io. This bot does not sign or
  // submit any transaction.
  console.log("Swap step: finish the trade in your own wallet:", "https://nodetrail.io/terminal/");
}

// ---- Run ------------------------------------------------------------------
try {
  const check = await nodetrail.preTrade({ token: TOKEN, chain: CHAIN, payee: RECEIVING_WALLET });
  console.log("Pre-trade check delivered. Charged:", check.charged);
  if (check.receipt) console.log("Audit receipt:", check.receipt.receipt_id ?? "(see result.audit_receipt)");
  const decision = gate(check);
  if (!decision.go) {
    console.log("STOP before the swap step:", decision.why);
    process.exit(0);
  }
  console.log("Gate passed:", decision.why);
  finishOnNodetrail();
} catch (err) {
  // No signer configured lands here: the core client throws with the
  // decoded 402 quote in the message. Print it and stop, unchecked.
  console.log("STOP before the swap step: no payment was made.");
  console.log(String(err?.message ?? err).split("\n")[0]);
  console.log("Configure a signer (see the top of this file) to pay the quote and run the check.");
  process.exit(0);
}
