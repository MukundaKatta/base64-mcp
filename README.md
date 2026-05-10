# base64-mcp

[![npm](https://img.shields.io/npm/v/@mukundakatta/base64-mcp.svg)](https://www.npmjs.com/package/@mukundakatta/base64-mcp)
[![mcp](https://img.shields.io/badge/protocol-MCP-blue.svg)](https://modelcontextprotocol.io)

MCP server: encode/decode `base64`, `base64url`, `hex`, `percent`-encoding
in one place.

## Tool: `transform`

```json
{ "text": "hello", "operation": "encode", "encoding": "base64" }
```

→ `{ "result": "aGVsbG8=" }`

```json
{ "text": "aGVsbG8=", "operation": "decode", "encoding": "base64" }
```

→ `{ "result": "hello" }`

`encoding`: `base64` | `base64url` | `hex` | `percent`. `operation`: `encode` | `decode`.

MIT.
