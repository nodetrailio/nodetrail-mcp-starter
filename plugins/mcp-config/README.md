# MCP install configs — Nodetrail

The Nodetrail MCP server is remote (Streamable HTTP) at `https://nodetrail.io/mcp`. No local server and no key to install.

- **Claude Desktop** — custom connectors accept the URL directly: Settings → Connectors → Add custom connector → paste `https://nodetrail.io/mcp`. If you use `claude_desktop_config.json` (local stdio servers only), use `claude-desktop.json` in this folder, which bridges to the remote server with `mcp-remote`.
- **Cursor** — copy `cursor.json` into `~/.cursor/mcp.json` or a project `.cursor/mcp.json`.
- **Windsurf** — copy `windsurf.json` into your Windsurf MCP config (`mcp_config.json`).

Paid MCP tools return an x402 quote when called without payment; your own x402 client pays the quote from your wallet. `nodetrail_info` needs no payment.

Information only. Not investment advice. Support: support@nodetrail.io
