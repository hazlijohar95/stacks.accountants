import { defineConfig } from "cf/config";

export default defineConfig({
  accountId: "9c006d850453ab5c068f5688d138521b",
  worker: {
    name: "stacks-accountants",
    compatibilityDate: "2026-12-27",
    workersDev: true,
  },
});
