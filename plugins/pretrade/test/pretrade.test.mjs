// Tests for @nodetrail/pretrade. No network and no payment: a stub fetch
// plays the server (402 quote, then a delivered result) and a stub signer
// records the quote it was asked to sign.
// Run from plugins/pretrade:  npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { createNodetrail, preTrade, configureNodetrail } from "../src/index.ts";

const QUOTE = {
  x402Version: 2,
  accepts: [
    {
      scheme: "exact",
      network: "eip155:8453",
      amount: "50000",
      asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      payTo: "0x0000000000000000000000000000000000000000",
    },
  ],
};

function quoteResponse() {
  return new Response(
    JSON.stringify({ ok: false, error: { code: "payment_required" }, price: { usd: "0.05" } }),
    {
      status: 402,
      headers: {
        "content-type": "application/json",
        "payment-required": Buffer.from(JSON.stringify(QUOTE)).toString("base64"),
      },
    },
  );
}

function deliveredResponse(extra = {}) {
  return new Response(
    JSON.stringify({
      ok: true,
      paid: true,
      level: "Low",
      audit_receipt: { schema: "nodetrail.audit_receipt.v1", receipt_id: "test-receipt" },
      ...extra,
    }),
    { status: 200, headers: { "content-type": "application/json" } },
  );
}

test("preTrade: 402 quote -> signer -> retry with PAYMENT-SIGNATURE -> result + receipt", async () => {
  const calls = [];
  let signedQuote = null;
  const fetchImpl = async (url, init) => {
    calls.push({ url: String(url), headers: init?.headers ?? {} });
    return calls.length === 1 ? quoteResponse() : deliveredResponse();
  };
  const signer = {
    async signPayment(quote) {
      signedQuote = quote;
      return "test-payment-signature";
    },
  };
  const nodetrail = createNodetrail({ signer, fetchImpl });
  const check = await nodetrail.preTrade({
    token: "So11111111111111111111111111111111111111112",
    wallet: "CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM",
  });

  assert.equal(calls.length, 2);
  const url = new URL(calls[0].url);
  assert.equal(url.pathname, "/api/x402/v1/pre-trade");
  assert.equal(url.searchParams.get("address"), "So11111111111111111111111111111111111111112");
  // wallet is the documented alias of payee for the receiving address.
  assert.equal(url.searchParams.get("payee"), "CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM");
  assert.equal(url.searchParams.get("chain"), "solana");
  // The signer was handed the decoded quote from the PAYMENT-REQUIRED header.
  assert.equal(signedQuote.x402Version, 2);
  assert.equal(signedQuote.accepts[0].amount, "50000");
  assert.equal(calls[1].headers["PAYMENT-SIGNATURE"], "test-payment-signature");
  // Result shaping: parsed result plus the audit receipt lifted out.
  assert.equal(check.ok, true);
  assert.equal(check.charged, true);
  assert.equal(check.result.level, "Low");
  assert.equal(check.receipt.receipt_id, "test-receipt");
});

test("trioPreTrade: hits the bundle route with token, wallet and payee", async () => {
  const urls = [];
  const fetchImpl = async (url) => {
    urls.push(String(url));
    return urls.length === 1 ? quoteResponse() : deliveredResponse();
  };
  const signer = { async signPayment() { return "sig"; } };
  const nodetrail = createNodetrail({ signer, fetchImpl });
  const check = await nodetrail.trioPreTrade({
    token: "So11111111111111111111111111111111111111112",
    wallet: "CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM",
    payee: "CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM",
    chain: "base",
  });
  const url = new URL(urls[0]);
  assert.equal(url.pathname, "/api/x402/v1/scan/trio-pre-trade");
  assert.equal(url.searchParams.get("wallet"), "CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM");
  assert.equal(url.searchParams.get("payee"), "CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM");
  assert.equal(url.searchParams.get("chain"), "base");
  assert.equal(check.ok, true);
});

test("no signer: the 402 quote surfaces as an error and nothing is paid", async () => {
  const fetchImpl = async () => quoteResponse();
  const nodetrail = createNodetrail({ fetchImpl });
  await assert.rejects(
    () => nodetrail.preTrade({ token: "So11111111111111111111111111111111111111112", payee: "CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM" }),
    /Payment required\. Provide a PaymentSigner/,
  );
});

test("preTrade without a receiving address fails before any call", async () => {
  let called = false;
  const fetchImpl = async () => { called = true; return deliveredResponse(); };
  const nodetrail = createNodetrail({ fetchImpl });
  await assert.rejects(() => nodetrail.preTrade({ token: "So11111111111111111111111111111111111111112" }), /receiving address/);
  assert.equal(called, false);
});

test("a direct 200 (no 402) passes through without the signer", async () => {
  let signerCalled = false;
  const fetchImpl = async () => deliveredResponse({ audit_receipt: undefined });
  const signer = { async signPayment() { signerCalled = true; return "sig"; } };
  const nodetrail = createNodetrail({ signer, fetchImpl });
  const check = await nodetrail.preTrade({
    token: "So11111111111111111111111111111111111111112",
    payee: "CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM",
  });
  assert.equal(signerCalled, false);
  assert.equal(check.ok, true);
  assert.equal(check.receipt, null);
});

test("one-line form: configureNodetrail once, then preTrade anywhere", async () => {
  const fetchImpl = async () => deliveredResponse();
  configureNodetrail({ fetchImpl });
  const check = await preTrade({
    token: "So11111111111111111111111111111111111111112",
    payee: "CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM",
  });
  assert.equal(check.ok, true);
  assert.equal(check.receipt.receipt_id, "test-receipt");
});
