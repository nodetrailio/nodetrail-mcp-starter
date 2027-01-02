# LangChain — Nodetrail tools (Python)

Install: `pip install -r requirements.txt`, add `core/python` to your path (the tools module does this for the in-repo layout), then:

```python
from nodetrail_x402 import NodetrailClient
from nodetrail_langchain import build_tools
tools = build_tools(NodetrailClient(signer=my_x402_signer))  # signer backed by the x402 package 2.x
```

Default behavior: before any swap, call `nodetrail_pre_trade` (or `nodetrail_trio_scan`) first. The swap tool is a preflight check plus a link to finish on nodetrail.io — it never signs or submits a trade.

Information only. Not investment advice. Support: support@nodetrail.io
