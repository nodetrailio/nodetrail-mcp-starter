# Coinbase AgentKit — Nodetrail action provider

Install: add `NodetrailActionProvider` to your AgentKit `actionProviders` list. It is built on `plugins/core/typescript`.

```ts
import { AgentKit } from "@coinbase/agentkit";
import { nodetrailActionProvider } from "./src/index.js";
const agentKit = await AgentKit.from({ walletProvider, actionProviders: [nodetrailActionProvider()] });
```

Default behavior: before any swap, call `nodetrail_pre_trade` (or `nodetrail_trio_scan`) first. The swap action is a preflight check plus a link to finish on nodetrail.io — it never signs or submits a trade.

Information only. Not investment advice. Support: support@nodetrail.io
