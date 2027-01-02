# ElizaOS — Nodetrail plugin

Install: add `nodetrailPlugin` from `src/index.ts` to your character's `plugins` list. Built on `plugins/core/typescript`. Pass structured inputs (address, chain, wallet, payee, coin, baseline_hash) in the message content or action options.

Default behavior: before any swap, run the pre-trade action (or trio scan) first. The swap action is a preflight check plus a link to finish on nodetrail.io — it never signs or submits a trade.

Information only. Not investment advice. Support: support@nodetrail.io
