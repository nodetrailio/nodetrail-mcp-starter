"""LangChain tools for the Nodetrail paid x402 API, on the shared core.

DEFAULT BEHAVIOR: before any swap, call the pre-trade tool (or trio scan)
first. The swap tool is a preflight check plus a link to finish on
nodetrail.io. It never signs a transaction and never submits a trade.
"""
import json, sys
from pathlib import Path
from typing import Optional
from pydantic import BaseModel, Field
from langchain_core.tools import StructuredTool

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "core" / "python"))
from nodetrail_x402 import NodetrailClient  # noqa: E402

class ScanInput(BaseModel):
    address: Optional[str] = Field(default=None, description="Token, wallet or receiving address")
    wallet: Optional[str] = Field(default=None, description="Wallet address (trio scan)")
    chain: Optional[str] = Field(default=None, description="Chain id, for example solana or base")
    currency: Optional[str] = Field(default=None, description="Currency (XRPL tokens)")
    coin: Optional[str] = Field(default=None, description="Solana launchpad mint (fee-trail, launch-block)")
    payee: Optional[str] = Field(default=None, description="Receiving address (pre-trade)")
    expected: Optional[str] = Field(default=None, description="Address you meant to pay (payee-check)")
    token: Optional[str] = Field(default=None, description="Token to attach (payee-check)")
    baseline_hash: Optional[str] = Field(default=None, description="Baseline hash from an earlier firewall or drift result")

def build_tools(client: Optional[NodetrailClient] = None) -> list:
    c = client or NodetrailClient()
    def run(fn):
        def _call(**kwargs):
            clean = {k: v for k, v in kwargs.items() if v is not None}
            return json.dumps(fn(**clean), default=str)
        return _call
    defs = [
        ("nodetrail_pre_trade", "Pre-trade check ($0.05 USDC via x402): token scan + firewall + payee check in one payment. Run this before any swap.", lambda address, chain, payee: c.pre_trade(address, chain, payee)),
        ("nodetrail_firewall", "Firewall check ($0.03 USDC via x402): token facts, metadata firewall result, drift baseline.", lambda address, chain: c.firewall(address, chain)),
        ("nodetrail_trio_scan", "Trio scan ($0.05 USDC via x402): token + wallet + deep scan in one payment.", lambda address, wallet, chain=None, currency=None: c.trio_scan(address, wallet, chain, currency)),
        ("nodetrail_token_scan", "Token scan ($0.01 USDC via x402).", lambda address, chain=None, currency=None: c.token_scan(address, chain, currency)),
        ("nodetrail_wallet_scan", "Wallet scan ($0.02 USDC via x402).", lambda address, chain=None: c.wallet_scan(address, chain)),
        ("nodetrail_dev_scan", "Dev scan ($0.03 USDC via x402): deep scan with deployer history.", lambda address, chain=None, currency=None: c.dev_scan(address, chain, currency)),
        ("nodetrail_drift_check", "Drift check ($0.01 USDC via x402) against a baseline_hash from an earlier result.", lambda address, chain, baseline_hash: c.drift_check(address, chain, baseline_hash)),
        ("nodetrail_fee_trail", "Fee-trail ($0.05 USDC via x402) for a Solana launchpad coin or creator wallet.", lambda coin=None, wallet=None: c.fee_trail(coin=coin, wallet=wallet)),
        ("nodetrail_launch_block", "Launch-block ($0.02 USDC via x402): creation-slot buyers and supply for a Solana launchpad coin.", lambda coin: c.launch_block(coin)),
        ("nodetrail_payee_check", "Payee-check ($0.02 USDC via x402, $0.03 with token): facts about a receiving address before you pay it.", lambda address, chain=None, expected=None, token=None: c.payee_check(address, chain, expected, token)),
        ("nodetrail_info", "Nodetrail x402 info: prices, networks, status. No charge.", lambda: c.info()),
        ("nodetrail_swap_preflight", "Swap preflight: runs the pre-trade check first, then returns a link to finish on nodetrail.io. Preflight check plus a link only. Never signs, never submits a trade.", lambda address, chain, payee: c.swap_preflight(address, chain, payee)),
    ]
    return [StructuredTool.from_function(func=run(fn), name=name, description=desc, args_schema=ScanInput) for name, desc, fn in defs]
