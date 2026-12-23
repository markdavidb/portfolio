import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

const endpoint = new URL("http://127.0.0.1:3001/mcp");
const protocolVersion = "2025-11-25";
const field = z.enum(["role", "education"]);
const profileArguments = z.strictObject({
  fields: z.array(field).min(1).max(2),
});
const demoProfile = { role: "Demo role", education: "Demo education" };

function createMcpServer() {
  const server = new McpServer({ name: "portfolio-poc", version: "0.1.0" });
  server.registerTool(
    "get_profile",
    {
      description: "Look up the demo profile's role or education.",
      inputSchema: profileArguments,
      outputSchema: z.object({
        facts: z.array(z.object({ id: field, text: z.string() })),
      }),
    },
    ({ fields }) => {
      const result = {
        facts: fields.map((id) => ({ id, text: demoProfile[id] })),
      };
      return {
        content: [{ type: "text", text: JSON.stringify(result) }],
        structuredContent: result,
      };
    },
  );
  return server;
}

const httpServer = createServer(async (request, response) => {
  if (request.url !== endpoint.pathname) {
    response.writeHead(404).end();
    return;
  }
  if (
    request.headers.host !== endpoint.host ||
    (request.headers.origin && request.headers.origin !== endpoint.origin)
  ) {
    response.writeHead(403).end();
    return;
  }

  // A fresh SDK server and transport for every HTTP request, with no session ID.
  const server = createMcpServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  try {
    await server.connect(transport);
    await transport.handleRequest(request, response);
  } catch (error) {
    console.error("MCP request failed", error);
    if (!response.headersSent) response.writeHead(500).end();
  } finally {
    await server.close();
  }
});

// Optional live comparison using the same Gemini REST endpoint as /api/chat.
async function verifyGemini(tool: Tool) {
  if (!process.env.GEMINI_API_KEY) process.loadEnvFile(".env.local");
  const apiKey = process.env.GEMINI_API_KEY;
  assert(apiKey, "Set GEMINI_API_KEY before running the Gemini probe.");

  const selection = z.union([
    z.strictObject({
      tool: z.literal("get_profile"),
      arguments: profileArguments,
    }),
    z.strictObject({
      tool: z.literal("no_match"),
      arguments: z.strictObject({}),
    }),
  ]);
  const declarations = [
    {
      name: tool.name,
      description: tool.description,
      parametersJsonSchema: tool.inputSchema,
    },
    {
      name: "no_match",
      description: "No available profile field answers the question.",
      parametersJsonSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
    },
  ];
  const responseJsonSchema = {
    anyOf: declarations.map((declaration) => ({
      type: "object",
      properties: {
        tool: { type: "string", enum: [declaration.name] },
        arguments: declaration.parametersJsonSchema,
      },
      required: ["tool", "arguments"],
      additionalProperties: false,
    })),
  };

  for (const mode of ["native", "json"] as const) {
    for (const [question, expected] of [
      [
        "What is the demo profile's education?",
        { tool: "get_profile", arguments: { fields: ["education"] } },
      ],
      ["What is the weather today?", { tool: "no_match", arguments: {} }],
    ] as const) {
      try {
        const response = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
            },
            body: JSON.stringify({
              systemInstruction: {
                parts: [
                  {
                    text: "Select exactly one operation for the question. get_profile retrieves role or education. Choose no_match with empty arguments for unrelated questions.",
                  },
                ],
              },
              contents: [{ role: "user", parts: [{ text: question }] }],
              ...(mode === "native"
                ? {
                    tools: [{ functionDeclarations: declarations }],
                    toolConfig: { functionCallingConfig: { mode: "ANY" } },
                  }
                : {}),
              generationConfig: {
                maxOutputTokens: 512,
                thinkingConfig: { thinkingLevel: "MINIMAL" },
                ...(mode === "json"
                  ? { responseMimeType: "application/json", responseJsonSchema }
                  : {}),
              },
            }),
            signal: AbortSignal.timeout(30_000),
          },
        );
        if (!response.ok) {
          const error = await response.json();
          throw new Error(
            `HTTP ${response.status}: ${String(error.error?.message ?? "Request failed").replaceAll(apiKey, "[redacted]")}`,
          );
        }
        const result = (await response.json()) as {
          candidates?: {
            finishReason?: string;
            content?: {
              parts?: {
                thought?: boolean;
                text?: string;
                functionCall?: { name: string; args?: unknown };
              }[];
            };
          }[];
        };
        const candidate = result.candidates?.[0];
        const parts =
          candidate?.content?.parts?.filter((part) => !part.thought) ?? [];
        assert.equal(candidate?.finishReason, "STOP");
        let selected: unknown;
        if (mode === "native") {
          const calls = parts.flatMap((part) =>
            part.functionCall ? [part.functionCall] : [],
          );
          assert.equal(calls.length, 1);
          selected = { tool: calls[0].name, arguments: calls[0].args ?? {} };
        } else {
          selected = JSON.parse(parts.map((part) => part.text ?? "").join(""));
        }
        assert.deepEqual(selection.parse(selected), expected);
        console.log(`Gemini ${mode}:`, JSON.stringify(selected));
      } catch (error) {
        console.error(
          `Gemini ${mode} (${expected.tool}) failed:`,
          error instanceof Error ? error.message : error,
        );
        process.exitCode = 1;
      }
    }
  }
}

const transport = new StreamableHTTPClientTransport(endpoint);
const client = new Client({ name: "portfolio-poc-client", version: "0.1.0" });

await once(
  httpServer.listen(Number(endpoint.port), endpoint.hostname),
  "listening",
);
console.log(`MCP listening at ${endpoint}`);

try {
  await client.connect(transport, { timeout: 5_000 });
  assert.equal(transport.protocolVersion, protocolVersion);
  assert.equal(transport.sessionId, undefined);
  console.log(
    `Negotiated MCP protocol: ${transport.protocolVersion} (stateless)`,
  );

  const { tools } = await client.listTools(undefined, { timeout: 5_000 });
  assert.equal(tools.length, 1);
  assert.equal(tools[0].name, "get_profile");
  console.log("tools/list:", JSON.stringify(tools));

  const result = await client.callTool(
    {
      name: "get_profile",
      arguments: { fields: ["role", "education"] },
    },
    undefined,
    { timeout: 5_000 },
  );
  assert(!result.isError);
  assert.deepEqual(result.structuredContent, {
    facts: [
      { id: "role", text: "Demo role" },
      { id: "education", text: "Demo education" },
    ],
  });
  console.log("tools/call:", JSON.stringify(result.structuredContent));

  if (process.argv.includes("--gemini")) await verifyGemini(tools[0]);
} finally {
  try {
    await client.close();
  } finally {
    httpServer.close();
    await once(httpServer, "close");
  }
}
