# @nodetrail/pretrade

One-line Nodetrail pre-trade check for bots, on the shared core client in `../core/typescript/`.

Nodetrail Labs. Contact: support@nodetrail.io

## The one line

```ts
import { createNodetrail } from "@nodetrail/pretrade";

const nodetrail = createNodetrail({ signer });
const check = await nodetrail.preTrade({ token, wallet });
```

`preTrade` runs the Pre-Trade Bundle (`GET /api/x402/v1/pre-trade`, $0.05 per delivered call): the quick token scan, the AI Agent Firewall result and a Payee Check on the receiving address, in one payment. `wallet` is the receiving wallet you are about to pay (the bundle's payee input); pass it as `payee` if you prefer the route's own name. `chain` defaults to `"solana"`.

The bundle with the wallet scan included is one more line:

```ts
const check = await nodetrail.trioPreTrade({ token, wallet, payee });
```

`trioPreTrade` runs the Trio + Pre-Trade Bundle (`GET /api/x402/v1/scan/trio-pre-trade`, $0.08 per delivered call): the scan trio (quick token, wallet, deep) plus the firewall result and the payee check, one payment, one audit receipt.

Prefer module-level calls? Configure once and import the functions anywhere:

```ts
import { configureNodetrail, preTrade } from "@nodetrail/pretrade";

configureNodetrail({ signer });
const check = await preTrade({ token, wallet });
```

## What comes back

```ts
{
  ok: boolean,                          // the check was delivered
  charged: boolean,                     // the result reports a settled payment
  result: { ... },                      // the full parsed API result, unchanged
  receipt: { ... } | null,              // result.audit_receipt, lifted out
}
```

You are only charged if the check is delivered. A section that cannot be read returns the bundle uncharged, per the route rules in https://nodetrail.io/llms.txt.

## The signer

This wrapper holds no keys and hardcodes no amount or pay-to address. It reuses the core client's flow exactly:

1. Call the route.
2. The route answers HTTP 402 with a `PAYMENT-REQUIRED` quote.
3. Your signer signs the quote: `createNodetrail({ signer })`, where `signer.signPayment(quote)` returns a `PAYMENT-SIGNATURE` header value. Build it on `@x402/fetch` or `@x402/axios` 2.x for your bot wallet, the same signer the rest of the plugin pack uses.
4. The client retries once with the signature and returns the delivered result.

A fetch already wrapped by `@x402/fetch` 2.x can be passed instead: `createNodetrail({ fetchImpl })`. With neither, a paid call throws with the decoded quote in the error message and nothing is paid.

## Examples

- `examples/trading-bot.mjs` — a minimal trading-bot skeleton that runs the check before the swap step and stops when the check does not pass the bot's own gate. The swap step is a preflight plus a link to finish in your own wallet on nodetrail.io; the skeleton never signs or submits a trade.
- `examples/mcp-config.json` — the hosted MCP server instead of HTTP calls: point an MCP client at `https://nodetrail.io/mcp` and call the `nodetrail_pre_trade` tool. An unpaid tool call returns the x402 quote; pay it with your x402 client and call the tool again with `paymentSignature`.

Run the bot skeleton from this folder (Node 22.6+ for built-in type stripping, or use tsx):

```bash
node --import ./bootstrap.mjs examples/trading-bot.mjs
```

With no signer configured it prints the live $0.05 quote and stops before the swap step. It does not pay.

## Tests

Stubbed-fetch unit tests (no network, no payment) cover the quote -> sign -> retry flow, the bundle route and params, the no-signer error, and the one-line form:

```bash
npm test
```

## Notes

- Prices above are the list prices in llms.txt; the amount actually paid is always the amount in the 402 quote for that call.
- Facts only. The check returns facts about the token and the receiving address; whether to trade is the bot's own decision.
- Information only. Not investment advice.
