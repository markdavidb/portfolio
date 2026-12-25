import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { approvedAnswers } from "../app/portfolio-content.ts";
import {
  getProfileInputSchema,
  getProfileOutputSchema,
  type ProfileField,
} from "../lib/mcp/contracts.ts";

const sources = {
  home: { id: "home", label: "Portfolio home", url: "/" },
  about: { id: "about", label: "About me", url: "/about" },
};

const sourceByField: Record<ProfileField, keyof typeof sources> = {
  owner: "home",
  role: "home",
  focus: "home",
  background: "about",
  education: "about",
};

export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: "portfolio-mcp-server",
    version: "0.1.0",
  });

  server.registerTool(
    "get_profile",
    {
      title: "Get portfolio profile",
      description:
        "Retrieve approved facts about the portfolio owner, professional role, focus, background, and education, with links to the published information.",
      inputSchema: getProfileInputSchema,
      outputSchema: getProfileOutputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    ({ fields }) => {
      const facts = fields.map((id) => ({
        id,
        text: approvedAnswers[id],
        sourceId: sourceByField[id],
      }));
      const result = {
        facts,
        sources: [...new Set(fields.map((field) => sourceByField[field]))].map(
          (id) => sources[id],
        ),
      };

      return {
        content: [{ type: "text", text: JSON.stringify(result) }],
        structuredContent: result,
      };
    },
  );

  return server;
}
