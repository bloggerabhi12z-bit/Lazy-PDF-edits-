// The Lovable wrapper already supplies TanStack Start, React, Tailwind,
// path aliases and Nitro. Do not register those plugins a second time.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Keep existing Vercel builds working until the Cloudflare cutover is verified.
const cloudflare = process.env.LAZYPDF_DEPLOY_TARGET === "cloudflare";

export default defineConfig({
  tanstackStart: {
    server: {
      entry: "server",
    },
  },
  nitro: cloudflare
    ? {
        preset: "cloudflare_module",
        plugins: ["./server-runtime/cloudflare-office-bindings.mjs"],
        compatibilityDate: "2026-06-03",
        cloudflare: {
          wrangler: {
            name: "lazy-pdf-edits",
            compatibility_flags: ["nodejs_compat", "nodejs_compat_populate_process_env"],
            vars: {
              DOCX_CONVERTER_URL: "https://lazy-pdf-edits.onrender.com",
            },
            workers_dev: true,
            keep_vars: true,
            secrets: { required: ["DOCX_CONVERTER_SECRET"] },
          },
        },
      }
    : { preset: "vercel" },
});
