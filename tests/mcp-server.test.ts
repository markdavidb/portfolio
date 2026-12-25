import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { ErrorCode } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { approvedAnswers } from "../app/portfolio-content.ts";
import {
  getProfileInputSchema,
  getProfileOutputSchema,
  toolResultSchema,
} from "../lib/mcp/contracts.ts";
import { createMcpHttpServer } from "../mcp-server/server.ts";

const serviceToken = "test-only-service-token";
const authorization = `Bearer ${serviceToken}`;
const server = createMcpHttpServer(serviceToken);
const client = new Client({ name: "portfolio-test-client", version: "0.1.0" });
let endpoint: URL;
let transport: StreamableHTTPClientTransport;

before(async () => {
  await once(server.listen(0, "127.0.0.1"), "listening");
  const address = server.address();
  assert(address && typeof address !== "string");
  endpoint = new URL(`http://127.0.0.1:${address.port}/mcp`);
  transport = new StreamableHTTPClientTransport(endpoint, {
    requestInit: { headers: { Authorization: authorization } },
  });
  await client.connect(transport, { timeout: 5_000 });
});

after(async () => {
  await client.close();
  if (server.listening) {
    server.close();
    await once(server, "close");
  }
});

function post(body: unknown, headers: Record<string, string> = {}) {
  return fetch(endpoint, {
    method: "POST",
    headers: {
      Accept: "application/json, text/event-stream",
      "Content-Type": "application/json",
      "MCP-Protocol-Version": "2025-11-25",
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

test("discovers the read-only profile tool with strict input and output schemas", async () => {
  assert.equal(transport.protocolVersion, "2025-11-25");
  assert.equal(transport.sessionId, undefined);

  const { tools } = await client.listTools();
  assert.equal(tools.length, 1);
  const [tool] = tools;
  assert.equal(tool.name, "get_profile");
  assert.deepEqual(tool.annotations, {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  });
  assert.deepEqual(
    tool.inputSchema,
    z.toJSONSchema(getProfileInputSchema, { target: "draft-7", io: "input" }),
  );
  assert.deepEqual(tool.inputSchema.properties?.fields, {
    type: "array",
    minItems: 1,
    maxItems: 5,
    items: {
      type: "string",
      enum: ["owner", "role", "focus", "background", "education"],
    },
    uniqueItems: true,
    description: "Distinct published profile fields to retrieve.",
  });
  assert.equal(tool.inputSchema.additionalProperties, false);
  assert.deepEqual(
    tool.outputSchema,
    z.toJSONSchema(getProfileOutputSchema, { target: "draft-7", io: "output" }),
  );
});

test("returns the requested approved facts with matching published sources", async () => {
  const result = await client.callTool({
    name: "get_profile",
    arguments: {
      fields: ["owner", "role", "focus", "background", "education"],
    },
  });
  assert(!result.isError);
  const expected = {
    facts: [
      { id: "owner", text: approvedAnswers.owner, sourceId: "home" },
      { id: "role", text: approvedAnswers.role, sourceId: "home" },
      { id: "focus", text: approvedAnswers.focus, sourceId: "home" },
      { id: "background", text: approvedAnswers.background, sourceId: "about" },
      { id: "education", text: approvedAnswers.education, sourceId: "about" },
    ],
    sources: [
      { id: "home", label: "Portfolio home", url: "/" },
      { id: "about", label: "About me", url: "/about" },
    ],
  };
  assert.deepEqual(
    getProfileOutputSchema.parse(result.structuredContent),
    expected,
  );
  assert.deepEqual(result.content, [
    { type: "text", text: JSON.stringify(expected) },
  ]);

  const subset = await client.callTool({
    name: "get_profile",
    arguments: { fields: ["education", "background"] },
  });
  assert(!subset.isError);
  assert.deepEqual(subset.structuredContent, {
    facts: [expected.facts[4], expected.facts[3]],
    sources: [expected.sources[1]],
  });
});

test("rejects unauthorized discovery and execution with HTTP 401", async () => {
  for (const request of [
    { jsonrpc: "2.0", id: 1, method: "tools/list" },
    {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: { name: "get_profile", arguments: { fields: ["role"] } },
    },
  ]) {
    for (const credential of [
      undefined,
      "Bearer wrong-token",
      `Basic ${serviceToken}`,
    ]) {
      const response = await post(
        request,
        credential ? { Authorization: credential } : {},
      );
      assert.equal(response.status, 401);
      assert.equal(response.headers.get("www-authenticate"), "Bearer");
      assert.equal(await response.text(), "");
    }
  }
});

test("rejects malformed arguments, including duplicates and unknown fields", async () => {
  for (const args of [
    {},
    { fields: [] },
    { fields: ["role", "role"] },
    { fields: ["owner", "role", "focus", "background", "education", "owner"] },
    { fields: ["contact"] },
    { fields: "role" },
    { fields: [1] },
    { fields: ["role"], unexpected: true },
  ]) {
    const result = await client.callTool({
      name: "get_profile",
      arguments: args,
    });
    assert.equal(result.isError, true, JSON.stringify(args));
    assert.equal(result.structuredContent, undefined);
    assert.match(JSON.stringify(result.content), /Invalid arguments/);
  }
});

test("rejects malformed protocol requests and disallowed origins", async () => {
  const response = await post(
    {
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: { name: "get_profile", arguments: "role" },
    },
    { Authorization: authorization },
  );
  const error = await response.json();
  assert.equal(response.status, 200);
  assert.equal(error.id, 3);
  assert.equal(error.error.code, ErrorCode.InvalidParams);

  const forbidden = await post(
    { jsonrpc: "2.0", id: 4, method: "tools/list" },
    { Authorization: authorization, Origin: "https://untrusted.example" },
  );
  assert.equal(forbidden.status, 403);
});

test("validates the shared result contract and source references", () => {
  const valid = {
    facts: [{ id: "role", text: approvedAnswers.role, sourceId: "home" }],
    sources: [{ id: "home", label: "Portfolio home", url: "/" }],
  };
  assert(toolResultSchema.safeParse(valid).success);
  assert(toolResultSchema.safeParse({ facts: [], sources: [] }).success);
  assert(!toolResultSchema.safeParse({ ...valid, extra: true }).success);
  assert(!toolResultSchema.safeParse({ ...valid, sources: [] }).success);
  assert(
    !toolResultSchema.safeParse({
      ...valid,
      facts: [valid.facts[0], valid.facts[0]],
    }).success,
  );
  assert(
    !toolResultSchema.safeParse({
      ...valid,
      sources: [{ ...valid.sources[0], url: "//untrusted.example" }],
    }).success,
  );
});

test("requires a configured service token", () => {
  assert.throws(() => createMcpHttpServer(""), /MCP_SERVICE_TOKEN/);
  assert.throws(
    () => createMcpHttpServer("invalid token"),
    /MCP_SERVICE_TOKEN/,
  );
});
