#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const VERSION = '0.1.0';
const ENCODINGS = ['base64', 'base64url', 'hex', 'percent'] as const;
const OPS = ['encode', 'decode'] as const;
type Encoding = (typeof ENCODINGS)[number];
type Op = (typeof OPS)[number];

export function transform(text: string, op: Op, encoding: Encoding): string {
  if (op === 'encode') {
    if (encoding === 'percent') return encodeURIComponent(text);
    return Buffer.from(text, 'utf8').toString(encoding);
  }
  // decode
  if (encoding === 'percent') return decodeURIComponent(text);
  return Buffer.from(text, encoding).toString('utf8');
}

const server = new Server({ name: 'base64', version: VERSION }, { capabilities: { tools: {} } });

const TOOLS = [
  {
    name: 'transform',
    description:
      'Encode or decode a string in base64, base64url, hex, or percent-encoding. Round-trips UTF-8.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Source text.' },
        operation: { type: 'string', enum: [...OPS], description: 'encode or decode.' },
        encoding: { type: 'string', enum: [...ENCODINGS], default: 'base64' },
      },
      required: ['text', 'operation'],
    },
  },
] as const;

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args } = req.params;
  try {
    if (name !== 'transform') return errorResult('unknown tool: ' + name);
    const a = args as unknown as { text: string; operation: Op; encoding?: Encoding };
    const enc = a.encoding ?? 'base64';
    if (!OPS.includes(a.operation)) return errorResult(`unsupported operation: ${a.operation}`);
    if (!ENCODINGS.includes(enc)) return errorResult(`unsupported encoding: ${enc}`);
    return jsonResult({ result: transform(a.text, a.operation, enc) });
  } catch (err) {
    return errorResult('transform failed: ' + (err as Error).message);
  }
});

function jsonResult(value: unknown) {
  return { content: [{ type: 'text', text: JSON.stringify(value, null, 2) }] };
}
function errorResult(message: string) {
  return { isError: true, content: [{ type: 'text', text: message }] };
}

// Only start the stdio server when run as a script — not when imported by tests.
if (import.meta.url === `file://${process.argv[1]}`) {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write(`base64 MCP server v${VERSION} ready on stdio\n`);
}
