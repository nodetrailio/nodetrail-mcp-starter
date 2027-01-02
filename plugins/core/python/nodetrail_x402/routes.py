"""Canonical Nodetrail x402 v2 routes. Prices are display metadata only;
the amount paid is always read from the 402 quote at runtime."""
BASE_URL = "https://nodetrail.io"
ROUTES = {
    "info":        ("/api/x402/v1/info", "0", "Prices, networks and status. No charge."),
    "token_scan":  ("/api/x402/v1/scan/token", "0.01", "Quick token scan."),
    "wallet_scan": ("/api/x402/v1/scan/wallet", "0.02", "Quick wallet scan."),
    "dev_scan":    ("/api/x402/v1/scan/dev", "0.03", "Deep scan with deployer history."),
    "trio_scan":   ("/api/x402/v1/scan/trio", "0.05", "Token + wallet + deep scan in one payment."),
    "fee_trail":   ("/api/x402/v1/fee-trail", "0.05", "Creator fee trail."),
    "launch_block":("/api/x402/v1/launch-block", "0.02", "Launch block buyers and supply."),
    "payee_check": ("/api/x402/v1/payee-check", "0.02", "Facts about a receiving address. $0.03 with token=."),
    "firewall":    ("/api/x402/v1/firewall", "0.03", "AI Agent Firewall check."),
    "drift":       ("/api/x402/v1/drift", "0.01", "Drift check against an earlier baseline."),
    "pre_trade":   ("/api/x402/v1/pre-trade", "0.05", "Pre-trade bundle: token scan + firewall + payee check."),
}
