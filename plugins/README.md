# Nodetrail Plugin Pack

Framework integrations for Nodetrail's paid x402 API (x402 v2, USDC). One shared core, one folder per framework. Every integration exposes the same checks and follows the same payment flow:

1. Call a route.
2. The route answers HTTP 402 with a `PAYMENT-REQUIRED` quote.
3. Your x402 client pays the quote — the amount and the pay-to address are read from the quote at runtime, never hardcoded in this pack.
4. Retry the same call with the `PAYMENT-SIGNATURE` header.

Wallet keys come from your own environment or config. This pack never stores a key and never holds funds.

## Default behavior: check before any swap

**Before any swap, call the pre-trade check (`pre_trade`, $0.05) — or the trio scan — first.** Every integration in this pack states this default in its code and its own README.

The swap tool in each integration is described only as a **preflight check plus a link to finish on nodetrail.io**. It does not sign a transaction and does not submit a trade. Trades are finished by the trader in their own wallet on nodetrail.io.

## Contents

| Folder | What it is |
| --- | --- |
| `core/typescript/` | Shared x402 v2 client (TypeScript): route table, 402 quote handling, signer callback, retry with `PAYMENT-SIGNATURE`. Works with a signer backed by `@x402/fetch` or `@x402/axios` 2.x, or a pre-wrapped fetch. |
| `core/python/` | Shared x402 v2 client (Python, package `nodetrail_x402`): same flow, signer callable backed by the Python `x402` package 2.x. |
| `coinbase-agentkit/` | Coinbase AgentKit `ActionProvider` with one action per check. |
| `elizaos/` | ElizaOS `Plugin` with one action per check. |
| `solana-agent-kit/` | Solana Agent Kit plugin (name / methods / actions registration object). |
| `goat/` | GOAT SDK plugin class (`PluginBase`) registering one tool per check. |
| `langchain/` | LangChain `StructuredTool` set (Python), on the Python core. |
| `vercel-ai/` | Vercel AI SDK `tool()` set (TypeScript), on the TypeScript core. |
| `pretrade/` | One-line pre-trade wrapper (TypeScript), on the TypeScript core: `nodetrail.preTrade({ token, wallet })` and the $0.08 trio bundle, returning the result plus its audit receipt. |
| `mcp-config/` | MCP install configs for Claude Desktop, Cursor and Windsurf, pointing at `https://nodetrail.io/mcp`. |

## Tools exposed

`pre-trade check`, `firewall check`, `trio scan`, `token scan`, `wallet scan`, `dev scan`, `drift check`, `fee-trail`, `launch-block`, `payee-check`, `info`, plus the swap preflight described above.

## Prices

Prices are per delivered call, in USDC via x402. The amount charged is the amount in the 402 quote for that call.

| Route | Price |
| --- | --- |
| `GET /api/x402/v1/scan/token` | $0.01 |
| `GET /api/x402/v1/scan/wallet` | $0.02 |
| `GET /api/x402/v1/scan/dev` | $0.03 |
| `GET /api/x402/v1/scan/trio` | $0.05 |
| `GET /api/x402/v1/fee-trail` | $0.05 |
| `GET /api/x402/v1/launch-block` | $0.02 |
| `GET /api/x402/v1/payee-check` | $0.02 ($0.03 with `token=`) |
| `GET /api/x402/v1/firewall` | $0.03 |
| `GET /api/x402/v1/drift` | $0.01 |
| `GET /api/x402/v1/pre-trade` | $0.05 |
| `GET /api/x402/v1/scan/trio-pre-trade` | $0.08 |
| `GET /api/x402/v1/info` | No charge |

Route inputs and outputs: see https://nodetrail.io/llms.txt and each folder's README. Note the scan family uses the `/scan/` paths shown above.

## Install per framework

See the README inside each folder: `coinbase-agentkit/`, `elizaos/`, `solana-agent-kit/`, `goat/`, `langchain/`, `vercel-ai/`, and `mcp-config/` for MCP clients (Claude Desktop, Cursor, Windsurf).

## Notes for reviewers

- No wallet address, amount, or pay-to value is hardcoded anywhere in this pack; amounts come from the 402 quote.
- Framework entry points follow each framework's documented plugin shape. Exact registration details can vary by framework version — see the PR description for the points to double-check.

Information only. Not investment advice.

Support: support@nodetrail.io
