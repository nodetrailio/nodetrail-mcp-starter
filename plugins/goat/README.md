# GOAT SDK — Nodetrail plugin

Install: add the plugin to your GOAT client, for example `plugins: [nodetrail()]` in `getOnChainTools(...)`. Built on `plugins/core/typescript`.

Default behavior: before any swap, call `nodetrail_pre_trade` (or `nodetrail_trio_scan`) first. The swap tool is a preflight check plus a link to finish on nodetrail.io — it never signs or submits a trade.

Information only. Not investment advice. Support: support@nodetrail.io
