#!/usr/bin/env node
// Zero-dependency Node 18+ client for the Nodetrail MCP server.
// Calls initialize, tools/list, and nodetrail_scan_token for BONK on Solana.
// This script does not pay. An unpaid scan returns the x402 quote.

const MCP_URL = 'https://nodetrail.io/api/mcp';
const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';

async function rpc(id, method, params) {
  const res = await fetch(MCP_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
  });
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new Error(method + ' returned non-JSON HTTP ' + res.status);
  }
  if (!res.ok) {
    throw new Error(method + ' HTTP ' + res.status);
  }
  if (body.error) {
    throw new Error(method + ' JSON-RPC error: ' + JSON.stringify(body.error));
  }
  return { status: res.status, body };
}

function rails(accepts) {
  return (accepts || []).map((a) => ({
    network: a.network,
    amount: a.amount,
    asset: a.asset,
    payTo: a.payTo,
  }));
}

const init = await rpc(1, 'initialize', {
  protocolVersion: '2025-03-26',
  capabilities: {},
  clientInfo: { name: 'nodetrail-mcp-starter', version: '1.0.0' },
});
const server = init.body.result?.serverInfo;
if (!server?.name) {
  throw new Error('initialize did not return serverInfo');
}
console.log('initialize HTTP', init.status, 'server', server.name, server.version, 'protocol', init.body.result.protocolVersion);

const listed = await rpc(2, 'tools/list', {});
const tools = listed.body.result?.tools;
if (!Array.isArray(tools) || tools.length !== 10) {
  throw new Error('expected 10 tools, got ' + (Array.isArray(tools) ? tools.length : 'none'));
}
console.log('tools/list HTTP', listed.status, 'count', tools.length);
for (const tool of tools) {
  console.log('-', tool.name);
}

const scan = await rpc(3, 'tools/call', {
  name: 'nodetrail_scan_token',
  arguments: { address: BONK, chain: 'solana' },
});
const result = scan.body.result;
if (!result) {
  throw new Error('nodetrail_scan_token returned no result');
}
const structured = result.structuredContent || {};
console.log('nodetrail_scan_token HTTP', scan.status, 'BONK', BONK, 'chain solana');
if (structured.paymentRequired) {
  const quote = structured.quote || {};
  console.log('unpaid scan returned x402 quote');
  console.log('price USD', quote.price?.usd, 'asset', quote.price?.asset, 'x402Version', quote.x402Version);
  for (const rail of rails(quote.accepts)) {
    const label = rail.network === 'eip155:8453' ? 'Base USDC' : rail.network.startsWith('solana:') ? 'Solana USDC' : rail.network;
    console.log(label, 'network', rail.network, 'amount', rail.amount, 'asset', rail.asset);
  }
  console.log('No payment was sent. An x402 client pays one rail, then retries with paymentSignature.');
} else {
  const text = result.content?.[0]?.text || '';
  console.log('scan delivered');
  console.log(text.slice(0, 500));
}
console.log('ok');
