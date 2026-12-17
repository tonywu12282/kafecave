import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { MENU_TOOLS, SEARCH_MENU, searchMenu } from '../catalog.mjs';
import { prepareMcp } from '../cors.mjs';

function createMenuServer() {
  const server = new Server(
    { name: 'kafe-cave', version: '0.1.0' },
    { capabilities: { tools: {} } },
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: MENU_TOOLS,
  }));

  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    if (params.name !== SEARCH_MENU) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Unknown tool: ${params.name}` }],
      };
    }

    const result = searchMenu(params.arguments ?? {});
    if ('error' in result) {
      return {
        isError: true,
        content: [{ type: 'text', text: result.error }],
      };
    }

    return {
      content: [{ type: 'text', text: JSON.stringify(result) }],
    };
  });

  return server;
}

export default async function handler(request, response) {
  if (prepareMcp(request, response, process.env.ALLOWED_ORIGIN ?? '')) {
    return;
  }

  const server = createMenuServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  });

  response.on('close', () => {
    void transport.close();
    void server.close();
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(request, response);
  } catch (error) {
    console.error(error);
    if (!response.headersSent) {
      response.status(500).send('Internal server error');
    }
  }
}
