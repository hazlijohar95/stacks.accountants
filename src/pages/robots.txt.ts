import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) =>
  new Response(`# Search engines and AI crawlers are welcome.
# Summary for language models: ${new URL("/llms.txt", site).href}
User-agent: *
Allow: /
`);
