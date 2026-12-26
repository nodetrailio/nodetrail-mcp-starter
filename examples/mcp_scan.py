#!/usr/bin/env python3
"""Stdlib-only Python client for the Nodetrail MCP server.

Calls tools/list and nodetrail_info at https://nodetrail.io/api/mcp.
"""

import json
import sys
import urllib.request

MCP_URL = "https://nodetrail.io/api/mcp"


def rpc(req_id, method, params):
    payload = json.dumps(
        {"jsonrpc": "2.0", "id": req_id, "method": method, "params": params}
    ).encode("utf-8")
    req = urllib.request.Request(
        MCP_URL,
        data=payload,
        method="POST",
        headers={
            "content-type": "application/json",
            "accept": "application/json, text/event-stream",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as res:
        status = res.status
        body = json.loads(res.read().decode("utf-8"))
    if body.get("error"):
        raise RuntimeError(method + " JSON-RPC error: " + json.dumps(body["error"]))
    return status, body


def main():
    status, listed = rpc(1, "tools/list", {})
    tools = listed.get("result", {}).get("tools")
    if not isinstance(tools, list) or len(tools) != 10:
        raise RuntimeError("expected 10 tools")
    print("tools/list HTTP", status, "count", len(tools))
    for tool in tools:
        print("-", tool.get("name"))

    status, info = rpc(2, "tools/call", {"name": "nodetrail_info", "arguments": {}})
    result = info.get("result") or {}
    structured = result.get("structuredContent") or {}
    print("nodetrail_info HTTP", status)
    print("ok", structured.get("ok"), "live", structured.get("live"))
    print("acceptingPayments", structured.get("acceptingPayments"), "scanningOpen", structured.get("scanningOpen"))
    print("configuredRails", ", ".join(structured.get("configuredRails") or []))
    prices = structured.get("prices") or {}
    print("prices", json.dumps(prices, sort_keys=True))
    chains = structured.get("paidChains") or []
    print("paidChains", len(chains))
    if structured.get("ok") is not True:
        raise RuntimeError("nodetrail_info did not return ok")
    print("ok")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:
        print("error:", exc, file=sys.stderr)
        sys.exit(1)
