# Solana Agent Kit — Nodetrail plugin

Install: register the plugin with your kit instance, for example `agent.use(createNodetrailPlugin())` (or pass the default `NodetrailPlugin` export to the kit's plugin loader, per your kit version). Built on `plugins/core/typescript`.

Default behavior: before any swap, call `nodetrail_pre_trade` (or `nodetrail_trio_scan`) first. The swap method is a preflight check plus a link to finish on nodetrail.io — it never signs or submits a trade.

Information only. Not investment advice. Support: support@nodetrail.io
