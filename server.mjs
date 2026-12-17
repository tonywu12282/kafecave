// Kafe Cave - static page + MCP server (Streamable HTTP) at /api/mcp.
// Pattern based on TensorPass AI Connect web-components example.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { MENU_TOOLS, SEARCH_MENU, searchMenu } from './catalog.mjs';
import { prepareMcp } from './cors.mjs';

const PORT = Number(process.env.PORT) || 4173;
// Comma-separated origins allowed to call /api/mcp cross-origin, or * . Empty = same-origin only.
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? '';

function menuServer() {
  const server = new Server({ name: 'kafe-cave', version: '0.1.0' }, { capabilities: { tools: {} } });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: MENU_TOOLS }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    if (params.name !== SEARCH_MENU) {
      return { isError: true, content: [{ type: 'text', text: `Unknown tool: ${params.name}` }] };
    }
    const result = searchMenu(params.arguments ?? {});
    if ('error' in result) {
      return { isError: true, content: [{ type: 'text', text: result.error }] };
    }
    return { content: [{ type: 'text', text: JSON.stringify(result) }] };
  });
  return server;
}

async function handleMcp(request, response) {
  if (prepareMcp(request, response, ALLOWED_ORIGIN)) {
    return;
  }
  const server = menuServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  response.on('close', () => {
    void transport.close();
    void server.close();
  });
  await server.connect(transport);
  await transport.handleRequest(request, response);
}

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

async function serveStatic(pathname, response) {
  const safe = pathname === '/' ? '/index.html' : pathname;
  // prevent path traversal
  if (safe.includes('..')) {
    response.writeHead(400).end('Bad path');
    return;
  }
  const fileUrl = new URL(`.${safe}`, import.meta.url);
  try {
    const body = await readFile(fileUrl);
    const ext = safe.slice(safe.lastIndexOf('.'));
    response.writeHead(200, { 'content-type': CONTENT_TYPES[ext] || 'application/octet-stream' }).end(body);
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found');
  }
}

createServer((request, response) => {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost');
  const handled = pathname === '/api/mcp' ? handleMcp(request, response) : serveStatic(pathname, response);
  handled.catch((error) => {
    console.error(error);
    if (!response.headersSent) response.writeHead(500).end('Internal server error');
  });
}).listen(PORT, () => {
  console.log(`Kafe Cave running at http://localhost:${PORT}`);
  console.log(`MCP endpoint: http://localhost:${PORT}/api/mcp`);
});
