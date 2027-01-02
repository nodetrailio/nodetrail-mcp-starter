"""x402 v2 client wrapper for Nodetrail.

Flow: call a route, read the HTTP 402 PAYMENT-REQUIRED quote (base64 JSON),
pay it with the caller's signer, retry with the PAYMENT-SIGNATURE header.
The amount and pay-to address are read from the quote at runtime and are
never hardcoded. Keys stay in the caller's environment/config.

`signer` is a callable taking the decoded quote dict and returning the
PAYMENT-SIGNATURE header value. The Python `x402` package 2.x can back it.
"""
import base64, json
import httpx
from .routes import BASE_URL, ROUTES

class NodetrailClient:
    def __init__(self, signer=None, base_url=BASE_URL):
        self.signer = signer
        self.base_url = base_url

    def call(self, route_key, **params):
        path, _price, _desc = ROUTES[route_key]
        url = self.base_url + path
        params = {k: v for k, v in params.items() if v is not None}
        with httpx.Client(timeout=30) as http:
            res = http.get(url, params=params)
            if res.status_code != 402:
                return res.json()
            header = res.headers.get("payment-required")
            if not header:
                raise RuntimeError("402 response without a PAYMENT-REQUIRED header")
            quote = json.loads(base64.b64decode(header))
            if self.signer is None:
                raise RuntimeError("Payment required. Provide a signer backed by the x402 package 2.x. Quote: " + json.dumps(quote))
            signature = self.signer(quote)
            res = http.get(url, params=params, headers={"PAYMENT-SIGNATURE": signature})
            return res.json()

    def info(self): return self.call("info")
    def token_scan(self, address, chain=None, currency=None): return self.call("token_scan", address=address, chain=chain, currency=currency)
    def wallet_scan(self, address, chain=None): return self.call("wallet_scan", address=address, chain=chain)
    def dev_scan(self, address, chain=None, currency=None): return self.call("dev_scan", address=address, chain=chain, currency=currency)
    def trio_scan(self, address, wallet, chain=None, currency=None): return self.call("trio_scan", address=address, wallet=wallet, chain=chain, currency=currency)
    def fee_trail(self, coin=None, wallet=None): return self.call("fee_trail", coin=coin, wallet=wallet)
    def launch_block(self, coin): return self.call("launch_block", coin=coin)
    def payee_check(self, address, chain=None, expected=None, token=None): return self.call("payee_check", address=address, chain=chain, expected=expected, token=token)
    def firewall(self, address, chain): return self.call("firewall", address=address, chain=chain)
    def drift_check(self, address, chain, baseline_hash): return self.call("drift", address=address, chain=chain, baseline_hash=baseline_hash)
    def pre_trade(self, address, chain, payee): return self.call("pre_trade", address=address, chain=chain, payee=payee)

    def swap_preflight(self, address, chain, payee):
        """Preflight check plus a link to finish on nodetrail.io.
        DEFAULT BEHAVIOR: run the pre-trade check first, always.
        Never signs a transaction and never submits a trade."""
        return {"pre_trade": self.pre_trade(address, chain, payee),
                "finish_url": "https://nodetrail.io/terminal/",
                "note": "Preflight only. Finish the trade in your own wallet on nodetrail.io."}
