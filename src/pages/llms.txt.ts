import type { APIRoute } from "astro";
import { tools } from "../library";
import { fields, name, repository, statement, tagline } from "../site";

export const GET: APIRoute = ({ site }) => {
  const absolute = (path: string) => new URL(path, site).href;
  const shelves = fields.map(({ id, name: title, summary }) => {
    const listed = tools
      .filter((tool) => tool.field === id)
      .map(({ name, live, line, source }) => `- [${name}](${absolute(live)}): ${line} [Code](${source}).`);
    return `## ${title}\n\n${summary} Page: ${absolute(`/${id}`)}\n\n${listed.join("\n")}`;
  });
  return new Response(`# ${name}

> ${tagline}. ${statement}

Everything listed here is free and open source. The tax calculator covers Malaysia. These tools give information, not tax, audit or accounting advice.

${shelves.join("\n\n")}

## Links

- [Website](${absolute("/")}): the home page
- [Source code](${repository}): this site and the tools that run on it, MIT licensed
`);
};
