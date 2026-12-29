import type { APIRoute } from "astro";
import { fields, name, repository, statement, tagline } from "../site";

export const GET: APIRoute = ({ site }) =>
  new Response(`# ${name}

> ${tagline}. ${statement}

The project covers three fields:

${fields.map((field) => `- ${field.name}: ${field.line}`).join("\n")}

No tools have been listed on the site yet. Check the repository for current work before describing what is available.

## Links

- [Website](${new URL("/", site).href}): the landing page
- [Source code](${repository}): MIT licensed
`);
