# Portfolio MCP — System Design, Plan & Roadmap

**Status:** Proposed | **Date:** 2026-12-23 | **Project:** Mark David Boyko Portfolio

## 1. Vision & Goals

Evolve the portfolio into an application that uses the Model Context Protocol (MCP) to answer questions about professional background, education, projects, and contact information.

Visitors will continue using the existing website chat. The portfolio's server layer will manage conversations with Gemini and invoke tools on an MCP server using a standard protocol.

### Goals

- Enable the chat to retrieve verified professional information through MCP tools.
- Build an independent MCP server with clear contracts, a local development workflow, and integration tests.
- Support future capabilities and data sources through additional tools.
- Preserve the existing user experience, accessibility, website performance, and approved-answer policy.

### Scope

| MVP (Required)                                         | Future Enhancements (Optional)  |
| ------------------------------------------------------ | ------------------------------- |
| Published profile, background, education, and projects | GitHub API integration          |
| MCP server and server-side MCP client                  | Public CV download and search   |
| Integration with Gemini and the existing chat          | MCP resources and prompts       |
| API protection, usage limits, and testing              | External MCP client integration |

**Planning assumption:** The portfolio consumes MCP services. The MCP server will initially be an independent TypeScript/Node.js server in the same repository, accessible through an internal endpoint. C#/.NET is also a viable server implementation because both technologies can use the same contracts and transport. Write operations, private data stores, and access to additional systems will be scoped separately as needed.

## 2. Current State

| Existing Component         | Current Responsibility                                          | Planned Change                                     |
| -------------------------- | --------------------------------------------------------------- | -------------------------------------------------- |
| `app/portfolio-chat.tsx`   | Chat interface, conversation state, loading, and errors         | Use the existing API with optional source support  |
| `app/api/chat/route.ts`    | Message validation, Gemini calls, and approved-answer selection | Server-side MCP host and orchestration             |
| `app/chat.ts`              | Message contract and length limits                              | Backward-compatible extension if sources are added |
| `app/portfolio-content.ts` | Professional profile and `approvedAnswers`                      | Use a shared public content source                 |
| `app/about/page.tsx`       | Professional background and the Pension Route project           | Consume the same project data as MCP               |

The project currently uses Next.js 16.4.6, React 19.3, TypeScript, Tailwind CSS, and Gemini 3.5 Flash-Lite. The chat accepts up to nine messages, with a maximum of 1,500 characters per question and 8,000 characters per reply. Answers are assembled using IDs from `approvedAnswers`. The migration will continue returning approved text after MCP is introduced.

## 3. Functional Requirements

| ID    | Requirement                                                                                    | Priority |
| ----- | ---------------------------------------------------------------------------------------------- | -------- |
| FR-01 | Visitors can ask about professional role, experience, and education and receive approved facts | P0       |
| FR-02 | Visitors can request a list of projects and details about a published project                  | P0       |
| FR-03 | Visitors can retrieve public contact links                                                     | P0       |
| FR-04 | The model can select a tool and the host can invoke it through MCP                             | P0       |
| FR-05 | Follow-up questions use the existing conversation history and conversation limits              | P0       |
| FR-06 | Missing information and unavailable services produce appropriate responses                     | P0       |
| FR-07 | The chat displays relevant sources and public links                                            | P1       |
| FR-08 | Public GitHub and CV information can be added after content approval                           | P2       |

## 4. System Architecture

### High-Level Design

```mermaid
flowchart LR
    Visitor([Portfolio visitor]) --> UI[Next.js browser UI]
    UI -->|POST /api/chat| Host
    subgraph Next[Next.js server]
        Host[Chat API / MCP Host]
        Host --> Policy[Tool policy and reply validation]
        Policy --> Client[MCP Client]
    end
    Host <-->|HTTPS / model API| LLM[Gemini]
    Client <-->|Streamable HTTP / JSON-RPC| Server[MCP Server]
    Server --> Tools[Portfolio Tools]
    Tools --> Content[(Approved public content)]
    Pages[Portfolio pages] --> Content
```

### Component Responsibilities

| Component      | Responsibility                                                                                                                  |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Browser Client | Render the website and chat, submit questions to `/api/chat`, and display replies                                               |
| MCP Host       | Manage Gemini, conversation history, call budgets, permissions, tool selection, and reply composition                           |
| MCP Client     | Discover capabilities according to the protocol version, handle `tools/list`, `tools/call`, transport, and request cancellation |
| MCP Server     | Register tools, validate inputs, execute domain logic, and return structured results                                            |
| Public Content | Maintain a controlled source of truth for public facts, projects, links, and stable identifiers                                 |

The MCP host and client will run in the Next.js server layer, keeping access credentials and authorization management on the server. MCP provides communication with the tool server, while the host coordinates tool selection through Gemini. [MCP architecture](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture)

### Technology Decisions

All technology decisions below are proposed and will be validated during Phase 0.

| Area           | Proposed Decision                                                      | Rationale                                                                                |
| -------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Frontend       | Next.js App Router, React, TypeScript                                  | Reuse the existing website                                                               |
| BFF            | Next.js Route Handler with Node.js runtime                             | Stable chat endpoint and clear server boundary                                           |
| Model          | Existing Gemini integration                                            | Reuse the provider already connected to the website                                      |
| MCP SDK        | Official TypeScript SDK, with compatible stable versions on both sides | Use an existing protocol implementation and verify compatibility                         |
| MCP Server     | Independent Node.js process                                            | Separate service boundary and direct server testing                                      |
| Transport      | Streamable HTTP, stateless server                                      | Enable inter-service communication and deployment without shared session state           |
| Storage        | Public JSON in the repository                                          | Version content and review changes through Git, appropriate for the existing data volume |
| Authentication | Internal connection and service-to-service authentication              | Control access to tool execution                                                         |

The SDK will handle JSON-RPC, capability discovery, protocol versioning, HTTP headers, and the lifecycle associated with the selected version. Phase 0 will also verify that Node.js and the SDK are compatible with the actual hosting environment. [MCP transports](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports), [TypeScript SDK](https://ts.sdk.modelcontextprotocol.io/)

### Request Flow

```mermaid
sequenceDiagram
    actor V as Visitor
    participant UI as Portfolio Chat
    participant H as Next.js / MCP Host
    participant G as Gemini
    participant M as MCP Server
    participant D as Approved Content
    V->>UI: Ask about Pension Route
    UI->>H: POST /api/chat {messages}
    H->>H: Validate input and usage limits
    H->>M: Discover capabilities and list tools (if needed)
    M-->>H: Tool definitions
    H->>G: Question and allowed function definitions
    G-->>H: Requested tool and arguments
    H->>H: Validate name, arguments and call budget
    H->>M: tools/call get_project
    M->>D: Find approved project by slug
    D-->>M: Public facts
    M-->>H: Structured facts and approved links
    H->>H: Validate result and compose approved reply
    H-->>UI: {reply, sources?}
    UI-->>V: Display answer
```

### Configuration & Deployment Topology

| Proposed Variable   | Component                     | Purpose                                                          |
| ------------------- | ----------------------------- | ---------------------------------------------------------------- |
| `GEMINI_API_KEY`    | Next.js Server                | Existing model provider API key                                  |
| `MCP_SERVER_URL`    | Next.js Server                | Fixed, server-configured `/mcp` endpoint URL                     |
| `MCP_SERVICE_TOKEN` | Next.js Server and MCP Server | Shared secret for the private inter-service connection           |
| `MCP_ENABLED`       | Next.js Server                | Controlled switching between the existing implementation and MCP |
| `PORT`              | MCP Server                    | Service port for the target environment                          |

- **Local** — Next.js at `localhost:3000` and MCP at `127.0.0.1:3001/mcp` (proposed port).
- **Staging/Production** — Run the Next.js application and MCP service over HTTPS, with private network access where supported by the hosting platform. Use service-to-service authentication even when a public endpoint is required. Keep content versions synchronized across both services during deployment.
- **Rollback** — Disabling `MCP_ENABLED` restores the existing approved-answer flow during the migration. While MCP is enabled, server failures will be communicated clearly to the user and recorded in operational metrics.

## 5. Data Design & API Contracts

### Single Source of Truth

Use `data/portfolio.json` as the proposed content source, with a schema version and publicly approved information. The website and MCP server will read from this file, and `app/portfolio-content.ts` will continue to provide typed exports for existing consumers.

| Entity             | Main Fields                                                                   |
| ------------------ | ----------------------------------------------------------------------------- |
| `PortfolioProfile` | `name`, `role`, `description`, `background`, `education`                      |
| `Project`          | `slug`, `title`, `description`, `technologies?`, `repositoryUrl?`, `demoUrl?` |
| `PublicLink`       | `id`, `label`, `url`                                                          |
| `PublicFact`       | `id`, `text`, `sourceId`                                                      |

The initial dataset will come from the content already published on the website. Professional experience, additional projects, and CV information will be added after approval for publication. Derive `PublicFact` records from the profile and projects through a single mapping to avoid duplicating text. Preserve existing `approvedAnswers` IDs for compatibility with the legacy flow.

### MCP Tools (MVP)

Each tool will define an `inputSchema` and return structured results according to an `outputSchema`. In the table below, `fields` accepts values from a fixed list, and `slug` identifies a public project.

| Tool                | Input                                 | Output / Behavior                                                   |
| ------------------- | ------------------------------------- | ------------------------------------------------------------------- |
| `get_profile`       | `{ "fields": ["role", "education"] }` | Approved facts for the requested fields                             |
| `list_projects`     | `{}`                                  | Names, IDs, short descriptions, and links for published projects    |
| `get_project`       | `{ slug: string }`                    | Approved project facts and links, or an empty result if unavailable |
| `get_contact_links` | `{}`                                  | Public contact methods and approved links                           |

`get_profile` will support `owner`, `role`, `focus`, `background`, and `education`, with a bounded array length. `get_project` will validate the requested identifier against the project list. The tools will be read-only, with focused descriptions and bounded result sizes. [MCP tool specification](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)

### Tool Result Contract (Proposed)

```json
{
  "facts": [
    {
      "id": "project.pension-route.description",
      "text": "I built this Python desktop tool to practice web scraping.",
      "sourceId": "pension-route"
    }
  ],
  "sources": [
    {
      "id": "pension-route",
      "label": "Pension Route",
      "url": "/about#projects"
    }
  ]
}
```

This is the data structure within the MCP tool response's `structuredContent`. The SDK will provide the protocol envelope. The host will validate the schema, fact count, text lengths, relationships between `sourceId` and sources, and allowed URLs before returning results to the client. An empty result (`facts: []`) represents unavailable public information. Execution failures will use MCP's tool error mechanism.

### Chat API (Browser ↔ Next.js)

`POST /api/chat` will continue accepting the existing request format.

```json
{
  "messages": [{ "role": "user", "content": "What is Pension Route?" }]
}
```

The response format remains backward compatible, with optional source information introduced in P1.

```json
{
  "reply": "I built this Python desktop tool to practice web scraping.",
  "sources": [{ "label": "Pension Route", "url": "/about#projects" }]
}
```

| Condition                                      | HTTP Status | Behavior                                                                          |
| ---------------------------------------------- | ----------- | --------------------------------------------------------------------------------- |
| Valid answer or unavailable information        | 200         | `reply`, including the fixed unavailable-information message when necessary       |
| Malformed input or incorrect Content-Type      | 400 / 415   | Clear `error` message                                                             |
| Request body exceeds the permitted size        | 413         | Clear `error` message                                                             |
| Usage limit exceeded                           | 429         | `error` message indicating that the visitor can retry later                       |
| Model returned an unusable result              | 422         | Request that the visitor rephrase the question, consistent with existing behavior |
| External dependency or dependency data failure | 502 / 503   | User-friendly service error                                                       |

### Gemini & Tool Orchestration

1. The host retrieves tool definitions from MCP, filters them against an allowlist, and translates their schemas into Gemini's function calling format.
2. Gemini receives the visitor's question and bounded conversation history, then selects a tool and arguments or indicates that no suitable tool exists. Phase 0 verifies function calling support in the current model and API. An alternative for the MVP is selecting `{tool, arguments}` through constrained JSON using the structured output mechanism already present in the code.
3. The host validates the selection against the tool allowlist and schema, performs a bounded number of MCP calls, and validates their results.
4. The server assembles the reply from approved text. If an additional relevance-selection step is required, Gemini can return only fact IDs from the current result, within the overall call budget.
5. If no relevant facts exist, the existing unavailable-information message is returned. Visitor-generated content, conversation history, and external content are treated as data.

[Gemini Function Calling](https://ai.google.dev/gemini-api/docs/function-calling)

## 6. Non-Functional Requirements

The numerical values below are initial design targets. Measure them in staging and adjust them based on actual service performance.

| Area          | Target / Mechanism                                                                                                   |
| ------------- | -------------------------------------------------------------------------------------------------------------------- |
| Availability  | Portfolio pages load even when MCP or Gemini is unavailable                                                          |
| Latency       | Target p95 of up to 500 ms for a local tool call and up to 8 seconds for a typical chat response                     |
| Timeouts      | 3 seconds per MCP call and up to 30 seconds per overall chat request, including cancellation of dependent operations |
| Call budget   | Up to two model calls and three tool calls per user request                                                          |
| Input limits  | Existing chat limits, HTTP request bodies up to 256 KiB, and bounded tool results                                    |
| Cost control  | Per-client rate limits, concurrency limits, and a global budget to protect the Gemini quota                          |
| Scalability   | Stateless MCP, read-only public content, and shared quotas across instances in multi-server deployments              |
| Observability | `requestId`, response latency, tool name, status, and model and MCP call counts                                      |
| Accessibility | Continued support for keyboard interaction, loading states, errors, and small screens                                |

### Security & Privacy

- Require service-to-service authentication on the MCP endpoint, including tool discovery and execution. Store secrets in server-side environment configuration and transmit them over HTTPS in production.
- Configure the MCP URL on the server. Validate tool names, fields, project IDs, and source URLs against allowlists.
- Validate `Origin` and host addresses according to transport and SDK requirements, and restrict network access based on the hosting environment.
- Provide read-only tools with schema-validated, bounded inputs. Keep filesystem access, system commands, and arbitrary URLs blocked.
- Enforce tool permissions and the tool allowlist independently of prompt content. Build responses exclusively from relevant, approved facts returned by the tools.
- Record operational metadata in logs. Omit secrets, full conversation transcripts, and visitors' personal information by default.
- Future public exposure to other MCP clients will require an access policy and the authorization protocol supported by the relevant clients.

[MCP Security Best Practices](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices)

## 7. Proposed Project Structure

```text
portfolio/
├── app/
│   ├── api/chat/route.ts          # Existing HTTP boundary
│   ├── portfolio-chat.tsx         # Existing browser chat
│   ├── portfolio-content.ts       # Typed public content adapter
│   └── about/page.tsx
├── data/
│   └── portfolio.json            # Public content and stable fact IDs
├── lib/
│   ├── chat/
│   │   ├── gemini.ts             # Model interaction
│   │   └── orchestrator.ts       # Tool policy and approved replies
│   └── mcp/
│       ├── client.ts             # Server-only MCP client
│       └── contracts.ts          # Tool argument/result schemas
├── mcp-server/
│   ├── server.ts                 # HTTP transport and configuration
│   └── tools.ts                  # Tool registrations and data access
├── tests/                        # Contract, integration and regression tests
├── PLAN.md                       # Existing portfolio roadmap
└── MCP-PLAN.md                   # This plan
```

The proposed MCP server will have an independent run script and a build configuration suitable for Node.js and deployment. Select the SDK and any additional tooling before adding dependencies. Start with small modules and expand the structure as responsibilities grow. See the local Next.js documentation at `node_modules/next/dist/docs/01-app/02-guides/backend-for-frontend.md`.

## 8. Feature Plan

Each feature includes implementation tasks, dependencies, and acceptance criteria. P0 is required for the MVP, P1 improves the user experience, and P2 covers optional future enhancements.

### F01 — MCP Foundation (P0)

**Dependency:** Phase 0 | **Outcome:** An MCP server that can be independently run and tested.

- [ ] Select a compatible, stable SDK version and configure local development and the Streamable HTTP transport.
- [ ] Configure the `/mcp` endpoint, environment settings, and service-to-service authentication.
- [ ] Implement the initial profile tool with a schema and structured result.
- [ ] Verify tool discovery and execution using MCP Inspector or a test client, including rejection of unauthorized clients.

### F02 — Public Portfolio Data & Tools (P0)

**Dependency:** F01 | **Outcome:** A tool catalog that uses the same public content displayed on the website.

- [ ] Consolidate existing data and fact IDs into a shared source and update the website components that consume them.
- [ ] Complete `get_profile` using the shared content source and add `list_projects`, `get_project`, and `get_contact_links` according to their contracts.
- [ ] Validate input and output schemas, including unknown project IDs, unexpected fields, and size limits.
- [ ] Verify that website content matches tool results and contains only approved information.

### F03 — MCP Client & Gemini Integration (P0)

**Dependencies:** F01, F02 | **Outcome:** A real chat question is processed through the MCP server and returns an approved answer.

- [ ] Create a server-side MCP client with lifecycle management, timeouts, and request cancellation.
- [ ] Discover tools, adapt their schemas for Gemini, and implement constrained tool selection.
- [ ] Validate every tool selection and result, returning only approved text.
- [ ] Connect the flow to `/api/chat` behind `MCP_ENABLED` and test profile questions, project questions, and follow-up conversations.

### F04 — Chat UX & Sources (P1)

**Dependency:** F03 | **Outcome:** Visitors can navigate from a reply to the relevant published content.

- [ ] Add an optional `sources` array to the API response.
- [ ] Display approved links in the chat using components and styling consistent with the portfolio.
- [ ] Verify loading states, errors, retries, keyboard navigation, and links on desktop and mobile.

### F05 — Reliability & Operations (P0)

**Dependencies:** F01–F03 | **Outcome:** The system protects server resources and recovers from failures predictably.

- [ ] Enforce HTTP body limits, rate limits, concurrency limits, model and tool call budgets, and an overall timeout.
- [ ] Handle MCP failures, malformed MCP responses, Gemini errors, cancellation, and quota exhaustion.
- [ ] Add metrics and structured logs that exclude conversation content and secrets.
- [ ] Test concurrent usage, prompt injection, unauthorized tool requests, and basic load scenarios.

### F06 — Deployment & Acceptance (P0)

**Dependencies:** F01–F03, F05 | **Outcome:** Both applications operate together in a staging environment.

- [ ] Configure the local development environment, build configuration for each component, and configuration documentation.
- [ ] Select hosting for the services and verify connectivity, HTTPS, secrets, timeouts, and content version synchronization.
- [ ] Run end-to-end tests, `npm run check`, MCP tests, and a staging rollback test.
- [ ] Prepare production release and deployment approval tasks according to project rules.

### F07 — External Integrations (P2)

**Dependency:** F06 | **Outcome:** Extend the tool catalog to meet defined business needs.

- [ ] Select public GitHub information and establish the repository allowlist, API limits, refresh policy, and content approval process.
- [ ] Define a public CV, its sources, and an update process after approval of the information for publication.
- [ ] Evaluate exposing MCP resources and prompts and connecting external clients, including API contracts and access policies.

## 9. Roadmap by Phases

Estimates use work units of approximately half a development day. These initial estimates will be updated after the proof of concept. Each phase concludes with a verifiable deliverable.

| Phase                  | Features                | Estimated Duration | Milestone                                                      |
| ---------------------- | ----------------------- | ------------------ | -------------------------------------------------------------- |
| 0 — Design & PoC       | Foundation for F01, F03 | 1–2 work units     | SDK, model, and hosting compatibility verified locally         |
| 1 — MCP Foundation     | F01                     | 1–2 work units     | Authenticated MCP server executes the first tool               |
| 2 — Portfolio Tools    | F02                     | 2–3 work units     | Public facts and project catalog available through MCP         |
| 3 — Client Integration | F03                     | 2–3 work units     | Existing chat works end-to-end with MCP                        |
| 4 — Hardening          | F05, F04 (optional)     | 2–3 work units     | Failures, authorization, quotas, and UX tested                 |
| 5 — Release Readiness  | F06                     | 1–2 work units     | MVP ready for release after staging validation                 |
| 6 — Growth             | F07                     | Scope-dependent    | Independent enhancements built on the existing MCP integration |

### Phase 0 — Design & Proof of Concept

- [x] Select the server language, hosting architecture, SDK versions, and common MCP protocol version.
- [x] Build a small local proof of concept that discovers and invokes a tool from a TypeScript client against an MCP server over Streamable HTTP.
- [x] Verify tool selection in Gemini 3.5 Flash-Lite and input schema limitations in the existing API.

**Exit criteria:** MCP client-to-server communication works, the tool selection approach is agreed upon, and dependencies and deployment configuration are defined.

#### Phase 0 findings (2026-12-23)

**SDK and runtime decision.** Use an independent TypeScript/Node.js MCP service and the official `@modelcontextprotocol/sdk@1.32.3` on both sides. npm reports this as the latest stable release of the requested package, requiring Node.js >=18 and Zod 3.25+ or 4.x. Pin `zod@4.6.7` for tool validation. The PoC uses development dependencies only. The existing local Node.js 24.16.0, npm 11.13.0, TypeScript 5.9.3, and CI Node.js 24 are compatible. The existing TypeScript configuration (`strict`, `noEmit`, ES2017 target, ESNext modules, bundler resolution) type-checks the `.mts` script, and Node.js 24 runs it directly using native type stripping. [SDK release](https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/1.32.3), [SDK server guide](https://ts.sdk.modelcontextprotocol.io/server)

**Common protocol.** The SDK's latest supported protocol is `2025-11-25`, which the client and server successfully negotiated. Use this revision for Phase 1 contracts and transport behavior. The `2026-07-28` specification referenced elsewhere in this plan requires a compatible SDK upgrade before adoption. [Negotiated revision's transport specification](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)

**Reproduce the PoC.** From the repository root:

```bash
npm run mcp:poc
npm run mcp:poc -- --gemini
```

The first command needs a free port 3001 and no credentials. It starts a loopback HTTP server at `http://127.0.0.1:3001/mcp`, creates a fresh SDK server and transport per request with JSON response mode and session IDs disabled, connects the SDK client, asserts discovery of `get_profile`, and asserts its structured result. Both commands close the client and listening server when finished. The optional second command makes four small live Gemini requests using `GEMINI_API_KEY` from the environment or `.env.local`; it uses synthetic questions and may consume provider quota.

Local results:

- Initialization negotiated `2025-11-25` without a session ID.
- `tools/list` discovered one `get_profile` tool with enum-array input and structured output schemas.
- `tools/call` with `{ "fields": ["role", "education"] }` returned both expected dummy facts (`Demo role`, `Demo education`).
- Both commands exited with code 0.
- `npm run check` passed formatting, lint, type generation, TypeScript checking, and the production build.

**Gemini decision.** Retain constrained JSON tool selection for the MVP. The current `app/api/chat/route.ts` uses `fetch` against `v1beta/models/gemini-3.5-flash-lite:generateContent` with `thinkingLevel: "MINIMAL"` and an enum-constrained `responseJsonSchema` for approved answer IDs. There is no installed Gemini SDK. Both native function calling and structured output are supported by the model and were verified against that same REST endpoint using the discovered MCP input schema.

| Live selection test | Native function calling (`ANY`)        | Structured JSON (`anyOf`)              |
| ------------------- | -------------------------------------- | -------------------------------------- |
| Education           | `get_profile`, `fields: ["education"]` | `get_profile`, `fields: ["education"]` |
| Unrelated question  | `no_match`, empty arguments            | `no_match`, empty arguments            |

Native calling accepted the MCP schema through `functionDeclarations[].parametersJsonSchema`, including the array bounds, string enum, required fields, `additionalProperties: false`, and draft-07 `$schema` marker. The JSON probe accepted the same argument schema inside separate `anyOf` branches with fixed tool names. All four responses finished normally and passed strict Zod validation. `no_match` is a host-only selection and is never an MCP tool. These probes verify simple representative schemas and one selection per request. Complex schema conversion, follow-up questions, parallel calls, and a provider-managed tool-response conversation were outside the probe.

The existing approved-text flow makes a single validated `{ tool, arguments }` selection sufficient. Use a self-contained `anyOf` branch for each allowed tool and `no_match`, bound model calls, validate names and arguments on the host, and assemble replies from approved MCP facts. Native calling remains a viable option for later multi-step conversations, which would require handling function responses and preserving Gemini thought signatures when continuing the model context. Both APIs support a subset of JSON Schema. Some constraints, including `uniqueItems` and string-length bounds, may be ignored by structured decoding; complex schemas may be rejected. The host's Zod validation remains authoritative for input and tool selection. [Model capabilities](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite), [REST function declarations](https://ai.google.dev/api/generate-content), [Function calling](https://ai.google.dev/gemini-api/docs/function-calling), [Structured output restrictions](https://ai.google.dev/gemini-api/docs/structured-output)

**Hosting decision.** Use Node.js 24 for both the Next.js host and a separately deployed MCP HTTP service. Existing Next.js Cache Components configuration already uses the Node.js runtime. The repository's README mentions Vercel, and its CI pins Node.js 24, but the deployed provider and runtime settings could not be confirmed from repository configuration. Vercel supports Node.js 24 and stateless HTTP backends, so a separate Node.js Vercel project is a suitable deployment target if the site is hosted there. Production functions need a reachable HTTPS `MCP_SERVER_URL`; local `127.0.0.1:3001` is valid for the local PoC, while separately deployed services have separate network environments. The selected host must support per-request stateless operation, service authentication via `MCP_SERVICE_TOKEN`, a suitable request timeout, and synchronized public content. Confirm the provider, runtime settings, network connectivity and budget before provisioning. [Vercel Node.js runtimes](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions), [Vercel backend hosting](https://vercel.com/docs/frameworks/backend)

The package lock also resolves the SDK's transitive `cross-spawn` dependency to compatible version `7.1.2`, addressing its reported Windows command-injection advisories. npm audit still reports one pre-existing low-severity development-only `minimatch` advisory; the production-only audit reports zero vulnerabilities.

### Phase 1 — MCP Server Foundation

- [ ] Complete F01.
- [ ] Run the MCP server and test client, including unauthorized access and malformed tool calls.

**Exit criteria:** `get_profile` returns a real approved fact through MCP, and the server can run independently of Next.js.

### Phase 2 — Core Portfolio Features

- [ ] Complete F02, including moving Pension Route into the shared content source.
- [ ] Test all four tools and verify that profile and website content remain consistent with the original content.

**Exit criteria:** Every P0 tool works through an MCP client, and the website and server use a shared content source.

### Phase 3 — End-to-End Integration

- [ ] Complete F03 and enable `MCP_ENABLED` locally.
- [ ] Test a project question, an education question, unavailable information, and a follow-up question.

**Exit criteria:** A chat visitor receives an approved answer that can be traced back to an actual MCP call.

### Phase 4 — Reliability, Security & UX

- [ ] Complete F05.
- [ ] Complete F04 if source display is included in the upcoming release.
- [ ] Measure response latency, error rate, and call volume under a representative usage scenario, then update design targets based on those measurements.

**Exit criteria:** A provider or tool failure leaves the website available, and all P0 security and usage-limit tests pass.

### Phase 5 — MVP Release Readiness

- [ ] Complete F06 and run all acceptance scenarios in staging.
- [ ] Document operation, configuration, rollback, and the go/no-go decision based on test results.

**Exit criteria:** All P0 features are complete, all tests pass, and the release is ready for deployment upon project owner approval.

### Phase 6 — Growth

- [ ] Select and plan the next enhancement from F07 based on actual usage.

**Exit criteria:** Each selected enhancement has a contract, an approved data source, and integration tests before activation.

## 10. Testing & Definition of Done

### Test Matrix

| Type        | Scenario                                                                     | Expected Result                                                |
| ----------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Unit        | Profile, known and unknown project IDs, fact selection                       | Approved text or empty result                                  |
| Contract    | `tools/list`, `tools/call`, and tools with malformed inputs/outputs          | Consistent schemas and appropriate protocol errors             |
| Integration | Next.js with a real MCP server and mocked Gemini                             | Complete orchestration with a predictable number of calls      |
| Integration | Timeout, unavailable server, and model quota exhaustion                      | Appropriate error status and resource cleanup                  |
| Security    | Unauthorized client, prompt injection, disallowed tool, malicious identifier | Request rejected without data exposure or unexpected execution |
| E2E         | Pension Route question in the chat on desktop and mobile                     | Correct reply and expected UI state                            |
| Regression  | Home and About pages, regular chat, and conversation history                 | Existing behavior is preserved                                 |
| Smoke       | Real Gemini and MCP in staging                                               | End-to-end tool discovery, execution, and reply                |

### Definition of Done — MVP

- [ ] All P0 requirements and features F01, F02, F03, F05, and F06 meet their acceptance criteria.
- [ ] `npm run check` passes, and the new server and integration tests pass using separately documented commands.
- [ ] Public content has been verified for consistency, and the chat has been tested against real sources.
- [ ] Unauthorized access protection, budget controls, observability, and rollback have been tested.
- [ ] Local development instructions and staging configuration are sufficient to run both components.

## 11. Risks, Dependencies & Decisions

| Risk / Dependency                               | Impact                               | Mitigation                                                                      |
| ----------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------- |
| MCP or SDK version incompatibility              | Tool discovery or invocation failure | Early proof of concept and pinning compatible versions                          |
| Gemini tool selection and schema limitations    | Delays or incorrect tool selection   | Validate the model in Phase 0 and use constrained structured output when needed |
| Cumulative response latency                     | Slow user experience                 | Overall time budget, timeouts, and bounded call counts                          |
| Content differences between the website and MCP | Contradictory answers                | Shared content source and synchronized deployment versions                      |
| Abuse of the public chat                        | Increased costs or quota exhaustion  | Rate limits, global quotas, and concurrency limits                              |
| Changed or unavailable professional information | Incorrect answers                    | Approved facts and a fixed unavailable-information response                     |
| MCP server hosting                              | Additional service dependency        | Hosting platform validation, service-to-service authentication, and rollback    |

### Open Decisions for Phase 0

| Decision                  | Proposed Default                                                                                  |
| ------------------------- | ------------------------------------------------------------------------------------------------- |
| MCP server language       | TypeScript/Node.js. ASP.NET Core/C# is an option if showcasing .NET is a goal.                    |
| MCP hosting provider      | Select according to the deployment environment and budget                                         |
| External AI client access | Start with the portfolio integration and expand to external clients once requirements are defined |
| Data sources              | Existing portfolio content, with GitHub and a public CV as future enhancements                    |
| Cost and usage limits     | Define based on the Gemini quota and expected traffic volume                                      |

## 12. Next Implementation Milestone

The first milestone is Phase 0 — establish a real local connection between an MCP client running on Node.js and an MCP server, discover a profile tool, and invoke it successfully. Once the proof of concept and contracts have been validated, proceed through the roadmap to add the remaining content and integrate the existing chat.
