import preact from "@astrojs/preact";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://stacks-accountants.hazli-johar.workers.dev",
  // One file a page, so /tax is served as it is, without a redirect to /tax/.
  build: { format: "file" },
  devToolbar: { enabled: false },
  integrations: [preact()],
});
