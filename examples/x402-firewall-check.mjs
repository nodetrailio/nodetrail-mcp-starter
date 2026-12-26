#!/usr/bin/env node
// Zero-dependency Node 18+ reader for the Nodetrail AI Agent Firewall quote.
// Calls GET /api/x402/v1/firewall and parses the HTTP 402 payment quote.
// This script does not pay, sign, or hold keys.

const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';
const url = 'https://nodetrail.io/api/x402/v1/firewall?chain=solana&address=' + BONK;

const res = await fetch(url, { headers: { accept: 'application/json' } });
const text = await res.text();
let body;
try {
  body = JSON.parse(text);
} catch {
  throw new Error('firewall returned non-JSON HTTP ' + res.status);
}

if (res.status !== 402) {
  throw new Error('expected HTTP 402 payment quote, got ' + res.status);
}

function decodePaymentRequired(header) {
  if (!header) return null;
  const padded = header + '='.repeat((4 - (header.length % 4)) % 4);
  return JSON.parse(Buffer.from(padded, 'base64').toString('utf8'));
}

const headerQuote = decodePaymentRequired(res.headers.get('payment-required'));
const accepts = body.accepts || headerQuote?.accepts || [];
const price = body.price || {};

const base = accepts.find((a) => a.network === 'eip155:8453');
const sol = accepts.find((a) => typeof a.network === 'string' && a.network.startsWith('solana:'));
if (!base || !sol) {
  throw new Error('quote did not list both Base USDC and Solana USDC');
}
if (price.usd !== '0.03' || base.amount !== '30000' || sol.amount !== '30000') {
  throw new Error('quote was not $0.03 USDC on both rails');
}

console.log('GET', url);
console.log('HTTP', res.status, body.error?.code || 'payment_required');
console.log('price USD', price.usd, 'atomic', price.atomic, 'asset', price.asset, 'x402Version', body.x402Version);
console.log('Base USDC', 'network', base.network, 'amount', base.amount, 'asset', base.asset, 'payTo', base.payTo);
console.log('Solana USDC', 'network', sol.network, 'amount', sol.amount, 'asset', sol.asset, 'payTo', sol.payTo);
if (headerQuote) {
  console.log('PAYMENT-REQUIRED header decoded, x402Version', headerQuote.x402Version, 'rails', (headerQuote.accepts || []).length);
}
console.log('How an agent wallet pays: read this 402 quote, pay one listed USDC rail with an x402 client, then retry the same request with the payment signature. Nodetrail holds no agent keys. Charged only if the check is delivered.');
console.log('No payment was sent.');
console.log('ok');
