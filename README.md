# stacks.accountants

Open source tools for accounting, tax and audit.

```sh
pnpm install
pnpm dev
pnpm check        # types and tests
pnpm run deploy   # build, then publish to Cloudflare
```

## What's here

- `src/tools`: the tools the pages run, as plain TypeScript with no dependencies. A transaction coder, bank reconciliation, a prepaid spreader, Malaysian personal tax, and a set for external audits: materiality, a journal reader, the first-digit test, a sample picker that projects errors, and an opinion finder.
- `src/library.ts`: the tools the site lists. Add one here and it reaches the page data and `llms.txt`.
- `src/accounting`, `src/tax`, `src/audit`: the parts of each page.
- `src/data`: `spending.json` holds lines from Malaysia’s 2020 federal statement, each with its page number. `tax.json` holds the reliefs, each with the sentence that states its limit and a link to where it was published.
- `scripts/og.py`: draws the pictures shown when a link is shared.

Each field is its own site: the accounting, tax and audit pages never link to each other. Parts marked “Concept” are drawings of tools that don’t exist yet. The photographs and textures were made with AI, and the people in them aren’t real.

Design tokens on the home page come from [Oscilloscope](https://github.com/elithrar/oscilloscope). Type is [OpenMono](https://openmono.com), under the [SIL Open Font License](src/fonts/OFL.txt), with Geist, Host Grotesk and Instrument Sans, also under the SIL Open Font License.

## License

[MIT](LICENSE). The fonts keep their own licence, and the tax relief data is [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
