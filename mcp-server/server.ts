import { createHash, timingSafeEqual } from "node:crypto";
import { createServer, type Server } from "node:http";
import { pathToFileURL } from "node:url";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {
  CallToolRequestSchema,
  ErrorCode,
} from "@modelcontextprotocol/sdk/types.js";
import { createMcpServer } from "./tools.ts";

const host = "127.0.0.1";

export function createMcpHttpServer(serviceToken: string): Server {
  if (!serviceToken || /\s/.test(serviceToken)) {
    throw new Error("MCP_SERVICE_TOKEN must be a non-empty bearer token.");
  }

  const expectedTokenHash = createHash("sha256").update(serviceToken).digest();

  return createServer(async (request, response) => {
    if (request.url !== "/mcp") {
      response.writeHead(404).end();
      return;
    }

    const token = request.headers.authorization?.match(/^Bearer (\S+)$/i)?.[1];
    if (
      !token ||
      !timingSafeEqual(
        createHash("sha256").update(token).digest(),
        expectedTokenHash,
      )
    ) {
      response.writeHead(401, { "WWW-Authenticate": "Bearer" }).end();
      return;
    }

    const authority = `${host}:${request.socket.localPort}`;
    if (
      request.headers.host !== authority ||
      (request.headers.origin !== undefined &&
        request.headers.origin !== `http://${authority}`)
    ) {
      response.writeHead(403).end();
      return;
    }

    // Stateless JSON responses do not require a standalone SSE stream or session deletion.
    if (request.method !== "POST") {
      response.writeHead(405, { Allow: "POST" }).end();
      return;
    }

    const server = createMcpServer();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
      maxRequestBodySize: 256 * 1024,
    });

    try {
      await server.connect(transport);
      // SDK v1 parses malformed call envelopes before its InvalidParams handler runs.
      const dispatch = transport.onmessage;
      transport.onmessage = (message, extra) => {
        if (
          "method" in message &&
          message.method === "tools/call" &&
          "id" in message &&
          !CallToolRequestSchema.safeParse(message).success
        ) {
          void transport
            .send({
              jsonrpc: "2.0",
              id: message.id,
              error: {
                code: ErrorCode.InvalidParams,
                message:
                  "Invalid tools/call parameters. Provide a tool name and an arguments object.",
              },
            })
            .catch(() => response.destroy());
          return;
        }
        dispatch?.(message, extra);
      };
      await transport.handleRequest(request, response);
    } catch {
      console.error("MCP request failed.");
      if (!response.headersSent) response.writeHead(500).end();
    } finally {
      await server.close();
    }
  });
}

function start(): void {
  const serviceToken = process.env.MCP_SERVICE_TOKEN ?? "";
  const portValue = process.env.PORT ?? "3001";
  const port = Number(portValue);
  if (
    !/^\d+$/.test(portValue) ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    throw new Error("PORT must be an integer between 1 and 65535.");
  }

  const server = createMcpHttpServer(serviceToken);
  server.on("error", () => {
    console.error("Unable to start MCP server.");
    process.exitCode = 1;
  });
  server.listen(port, host, () => {
    console.log(`MCP server listening at http://${host}:${port}/mcp`);
  });
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    start();
  } catch (error) {
    console.error(
      error instanceof Error ? error.message : "Unable to start MCP server.",
    );
    process.exitCode = 1;
  }
}
