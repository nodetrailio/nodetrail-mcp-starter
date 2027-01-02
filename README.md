# nodetrail-mcp-starter

Developer starter for Nodetrail's remote MCP server and the $0.03 USDC x402 AI Agent Firewall.

Nodetrail Labs.

This repo is a local starter. It does not hold keys or funds. The example scripts only read public endpoints. They do not pay, sign, or submit a payment.

## Endpoints

| What | URL |
| --- | --- |
| MCP server (Streamable HTTP) | https://nodetrail.io/mcp |
| Same MCP server (API path) | https://nodetrail.io/api/mcp |
| AI Agent Firewall ($0.03 USDC) | https://nodetrail.io/api/x402/v1/firewall |

The MCP server is keyless. `nodetrail_info` needs no payment. Paid tools return an x402 quote when called without payment. Your own x402 client pays that quote from the agent wallet, then the agent calls the tool again with `paymentSignature`.

## Connect an MCP client

Point the client at `https://nodetrail.io/mcp` (Streamable HTTP).

### Cursor

Add this to `~/.cursor/mcp.json` or a project `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "nodetrail": {
      "url": "https://nodetrail.io/mcp"
    }
  }
}
```

### Claude Desktop

Claude Desktop custom connectors accept the remote URL directly: Settings, Connectors, Add custom connector, then paste `https://nodetrail.io/mcp`.

If you use `claude_desktop_config.json`, that file starts local stdio servers. Bridge to the Streamable HTTP endpoint with `mcp-remote`:

```json
{
  "mcpServers": {
    "nodetrail": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://nodetrail.io/mcp"]
    }
  }
}
```

### Windsurf

Add this to Windsurf MCP config (`mcp_config.json`):

```json
{
  "mcpServers": {
    "nodetrail": {
      "serverUrl": "https://nodetrail.io/mcp"
    }
  }
}
```

## Live MCP tools

These 10 names and descriptions were copied from a live `tools/list` response at `https://nodetrail.io/api/mcp`.

| Tool | Description (live `tools/list`) |
| --- | --- |
| `nodetrail_info` | No charge. No payment and no input. Returns live prices, the 63 paid scan chains, the 2 live payment rails (Base USDC and Solana USDC), endpoint paths, acceptingPayments and scanningOpen. The open probe; start here. |
| `nodetrail_scan_token` | Quick contract scan, $0.01 per delivered call (USDC via x402). Input: address (mint or contract; on Sui a coin type, on NEAR an account), optional chain (one of 63 ids) and currency (XRPL). Output: JSON with ok, kind, chain, address, level (Low, Elevated, High or Unknown), findings, facts, metadata_firewall (Scout AI Metadata Firewall checking token metadata for prompt-injection and spoofing), smart_wallet_convergence, copycat_shield, wash_volume (Volume vs. Liquidity Check: 24h volume divided by liquidity, buys vs sells share, average trade size, status normal, elevated, anomalous or unavailable), uniswap_v4_hook (EVM only, present when a Uniswap v4 pool or hook is known: the 14 permission bits in the hook address, mask_hex, return_delta_flags, liquidity_removal_flags, status none, standard or elevated; optional input hook=<hook contract address>), coverage.not_checked, read_ms, data_age_s, paid, bucket "quick", settlement. Cached token/deep reads may be up to 8 minutes old. For deployer history, the $0.03 deep scan; for token+wallet+deep, trio at $0.05 vs $0.06 bought separately. An unpaid call returns the 402 quote; a retry with paymentSignature from your x402 client delivers the scan. Charged only if the scan is delivered. Example input: address=So11111111111111111111111111111111111111112, chain=solana. EXAMPLE DATA: the 200 example for GET /api/x402/v1/scan/token in https://nodetrail.io/openapi.json (placeholders, not a real scan). |
| `nodetrail_scan_wallet` | Quick wallet scan, $0.02 per delivered call (USDC via x402). Input: address (wallet), optional chain and currency. 20 chains only: solana, base, tron, sui, near, xrpl, ton, hedera, cardano, aptos, movement, injective, stacks, starknet, multiversx, algorand, icp, polkadot, stellar and hyperliquid. Any other chain returns an error and is not charged. Output: the same result shape as the quick contract scan, with bucket "quick", plus read_ms and data_age_s. Cached wallet reads may be up to 2 minutes old. An unpaid call returns the 402 quote; a retry with paymentSignature from your x402 client delivers the scan. Charged only if the scan is delivered. Example input: address=CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM, chain=solana. EXAMPLE DATA: the 200 example for GET /api/x402/v1/scan/wallet in https://nodetrail.io/openapi.json (placeholders, not a real scan). |
| `nodetrail_scan_dev` | Deep scan, $0.03 per delivered call (USDC via x402). Quick contract facts plus deployer history and the extra checks that chain allows, on any of the 63 paid chains. Input: address, optional chain and currency. Cheaper token-only facts: the $0.01 quick contract scan. Output: the same result shape, with bucket "deep", plus read_ms, data_age_s and coverage.not_checked. Cached token/deep reads may be up to 8 minutes old. An unpaid call returns the 402 quote; a retry with paymentSignature from your x402 client delivers the scan. Charged only if the scan is delivered. Example input: address=So11111111111111111111111111111111111111112, chain=solana. EXAMPLE DATA: the 200 example for GET /api/x402/v1/scan/dev in https://nodetrail.io/openapi.json (placeholders, not a real scan). |
| `nodetrail_scan_trio` | Scan trio, $0.05 per delivered call (USDC via x402) for quick contract + wallet + deep in one payment, vs $0.06 bought separately. Input: address (mint or contract for the quick and deep legs) and wallet (wallet leg), optional chain and currency. Output: the combined scan payload (level, facts, findings, coverage.not_checked, read_ms, data_age_s, paid, settlement). An unpaid call returns the 402 quote; a retry with paymentSignature from your x402 client delivers the scan. Charged only if the scan is delivered. Example input: address=So11111111111111111111111111111111111111112, wallet=CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM, chain=solana. EXAMPLE DATA: the 200 example for GET /api/x402/v1/scan/trio in https://nodetrail.io/openapi.json (placeholders, not a real scan). |
| `nodetrail_launch_block` | Launch Block, $0.02 per delivered call (USDC via x402). Input: coin (a pump.fun mint; mint and address are accepted as aliases). Output: who bought in the creation slot and the next two slots, how much supply they took, the dev buy and the first funders, plus ok, chain, coin, launch_block, paid, disclaimer. A mint that is not a pump.fun coin is refused with HTTP 422 before any charge. An unpaid call returns the 402 quote; a retry with paymentSignature from your x402 client delivers the scan. Charged only if the scan is delivered. Example input: coin=HAP9FcXubD88SjRHMY1kr5iukpRZgeMAgCBam3Vtpump. EXAMPLE DATA: the 200 example for GET /api/x402/v1/launch-block in https://nodetrail.io/openapi.json (placeholders, not a real Launch Block read). |
| `nodetrail_fee_trail` | Creator Fee-Trail, $0.05 per delivered call (USDC via x402 on Base or Solana). Canonical path /api/x402/v1/fee-trail; /feetrail is an alias. Input: coin (a Solana pump.fun mint; not address) or wallet (Solana creator). Optional: claims_limit (1–100, default 25). Output: claimed and unclaimed creator fees, and where claimed SOL went next. An invalid address is rejected with HTTP 400 before payment. An unpaid call returns the 402 quote; a retry with paymentSignature from your x402 client delivers the scan. Charged only if the scan is delivered. Example input: coin=HAP9FcXubD88SjRHMY1kr5iukpRZgeMAgCBam3Vtpump. EXAMPLE DATA: the unpaid 402 body may include a sample labeled EXAMPLE DATA. |
| `nodetrail_drift_check` | Post-Scan Drift Check, $0.01 per delivered call (USDC via x402). Compares an earlier scan with a fresh quick scan of the same token and lists facts that changed after the earlier scan: mint, freeze or owner authority re-enabled or changed, Token-2022 transfer fee bps changed, LP locked/burned % dropped by more than 10 points, Scout AI Metadata Firewall moving from clean to flagged, Volume vs. Liquidity Check status worsening. Input: address, optional chain, and baseline_facts (the earlier scan result JSON or the current_snapshot returned by an earlier drift check, as a JSON string) or baseline_hash (sha256 from an earlier drift check; hash-only mode reports whether anything changed, not which fact). Output: ok, drifted, changes[], baseline_hash, current_hash, current_snapshot, summary. Facts only, not a verdict. Large baselines: send them with POST /api/x402/v1/drift as a JSON body. An unpaid call returns the 402 quote; a retry with paymentSignature from your x402 client delivers the check. Charged only if the check is delivered. |
| `build_payee_check_request` | No charge. Checks a Payee Check request without reading any chain or paying: whether the receiving address (and the optional expected address and token) are valid, which chain would be read, the price ($0.02, or $0.03 with a token), and the exact URL to call with an x402 client. The paid check (GET /api/x402/v1/payee-check) returns facts about the receiving address and a character-by-character comparison with the expected address; never a verdict. |
| `nodetrail_agent_firewall` | AI Agent Firewall, $0.03 per delivered call (USDC via x402). One pre-trade call that returns the quick token scan facts, the Scout AI Metadata Firewall result (metadata_firewall), and a Drift Check baseline (drift_baseline) an agent can send back later. When the receipt signing key is present, the result includes an Ed25519 signed receipt. Input: address, optional chain. Facts only, not a verdict. An unpaid call returns the 402 quote; a retry with paymentSignature from your x402 client delivers the check. Charged only if the check is delivered. |

## $0.03 USDC x402 AI Agent Firewall

`GET https://nodetrail.io/api/x402/v1/firewall` returns HTTP `402` with a payment quote until an x402 payment is attached. The live quote prices the check at `$0.03` USDC (`30000` atomic units, 6 decimals) on:

- Base USDC (`eip155:8453`, asset `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`)
- Solana USDC (`solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp`, asset `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`)

Pass a token with `?chain=solana&address=<mint>` when you want the quote tied to that token. An agent wallet using an x402 client reads the `402` body and the `PAYMENT-REQUIRED` header, pays one listed rail, and retries the same request with the payment signature. Nodetrail does not hold the agent keys. The check is charged only if the read is delivered.

The firewall result is facts only: quick token scan facts, the Scout AI Metadata Firewall result, and a Drift Check baseline.

## One-line pre-trade check

Bots that want the check without the HTTP plumbing use the thin wrapper in `plugins/pretrade/`:

```ts
import { createNodetrail } from "@nodetrail/pretrade";

const nodetrail = createNodetrail({ signer });
const check = await nodetrail.preTrade({ token, wallet });
```

One line runs the Pre-Trade Bundle ($0.05: quick token scan, AI Agent Firewall result, Payee Check on the receiving wallet) and returns the parsed result plus its audit receipt. The Trio + Pre-Trade Bundle ($0.08) is `nodetrail.trioPreTrade({ token, wallet, payee })`. The wrapper reuses the core client's payment flow (402 quote, your signer, retry with `PAYMENT-SIGNATURE`); it holds no keys and hardcodes no amount or pay-to. A trading-bot skeleton that gates its swap step on the check, and an MCP config snippet for the hosted server, are in `plugins/pretrade/examples/`.

## Run the examples

Node 18+ and Python 3, with no added packages:

```bash
node examples/mcp-scan.mjs
node examples/x402-firewall-check.mjs
node --import ./plugins/pretrade/bootstrap.mjs plugins/pretrade/examples/trading-bot.mjs
python3 examples/mcp_scan.py
```

Or:

```bash
npm run test:mcp
npm run test:firewall
```

`examples/mcp-scan.mjs` calls `initialize`, `tools/list`, and `nodetrail_scan_token` for BONK on Solana. An unpaid scan returns the x402 quote inside the MCP result. The script prints that quote and exits `0`. It does not pay.

`examples/x402-firewall-check.mjs` calls the firewall, expects HTTP `402`, and prints the Base USDC and Solana USDC `$0.03` quote.

`examples/mcp_scan.py` calls `tools/list` and `nodetrail_info`.

## For Teams & Launchpads

Team Setup Sprint $499 · Managed Team API & Alerts $199/mo · Custom Integration: https://nodetrail.io/pricing/#teams
Daily Receipt Board with live Solana and Base token facts: https://nodetrail.io/receipts/

## Contact

support@nodetrail.io

## License

MIT. See [LICENSE](LICENSE).
