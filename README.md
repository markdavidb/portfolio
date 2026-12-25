This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Portfolio chat

The chat uses the Gemini 3.5 Flash-Lite API. Set `GEMINI_API_KEY` in `.env.local`
for local development or in your hosting provider's server environment variables.
The API key stays on the server. Obtain a key from [Google AI Studio](https://aistudio.google.com/apikey)
and use a free-tier project if you want to avoid charges. Update the shared
portfolio information and `approvedAnswers` in `app/portfolio-content.ts` as the
site grows. Add only public CV and portfolio facts you are comfortable sharing.
Gemini selects relevant fact IDs, and the server returns the corresponding
approved text. Questions outside the published information receive a fixed
response.

## Portfolio MCP server

Use Node.js 24 and set `MCP_SERVICE_TOKEN` to a private bearer token in your
environment or `.env.local`. Set `PORT` if the default port 3001 is unavailable.

```bash
npm run mcp:dev
npm run mcp:test
```

The independent server listens at `http://127.0.0.1:3001/mcp` and requires an
`Authorization: Bearer <token>` header for each request. Use `npm run mcp:start`
to run without file watching. The tests use an ephemeral loopback port and a
test-only token, so they can run alongside the development server.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
