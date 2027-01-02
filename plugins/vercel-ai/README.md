# Vercel AI SDK — Nodetrail tools

Install: pass the tools to `generateText` / `streamText`:

```ts
import { generateText } from "ai";
import { nodetrailTools } from "./src/index.js";
const { text } = await generateText({ model, tools: nodetrailTools(), prompt: "..." });
```

Built on `plugins/core/typescript`. Default behavior: before any swap, call `nodetrail_pre_trade` (or `nodetrail_trio_scan`) first. The swap tool is a preflight check plus a link to finish on nodetrail.io — it never signs or submits a trade.

Information only. Not investment advice. Support: support@nodetrail.io
