# LazyPDF: Cloudflare Workers migration

## Build and deploy (Workers with Static Assets, not Pages)

Connect the existing GitHub repository in Cloudflare Workers & Pages.
Use Worker name `lazy-pdf-edits`, production branch `main`, and repository root.
Set build variables:

- `LAZYPDF_DEPLOY_TARGET=cloudflare`
- `SKIP_DEPENDENCY_INSTALL=1`
- `NODE_VERSION=24`
- `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`: copy the current public Supabase configuration from Vercel or Supabase. Never use the service-role key.

Build command: `npm ci && npm run build`
Deploy command: `npx wrangler deploy --name lazy-pdf-edits`

Nitro generates the Worker entry point, assets configuration and Wrangler deployment config. Do not deploy the old Vercel output or a stale Windows-generated Wrangler redirect. If build and deploy run in separate environments, preserve the generated output and redirect together.

## Runtime settings

In Worker Settings > Variables and Secrets, set:

- `DOCX_CONVERTER_URL`: `https://lazy-pdf-edits.onrender.com` (confirm against existing production configuration).
- `DOCX_CONVERTER_SECRET`: the existing shared converter secret from Render. Required for Cloudflare deployment. Store as a runtime secret on the Worker named `lazy-pdf-edits`, never as a VITE_* variable, in build variables, or in Git. Wrangler checks that the required secret exists before deployment. To set it interactively without putting its value in shell history, run `npx wrangler secret put DOCX_CONVERTER_SECRET --name lazy-pdf-edits` from an authenticated local Wrangler session. Use `npx wrangler secret list --name lazy-pdf-edits` to verify the secret name (not its value). The native Cloudflare-only Nitro plugin reads the binding directly at runtime.

Keep Render and Supabase running. Cloudflare Workers do not run the Docker/LibreOffice conversion service. The existing server routes forward Word and Excel documents to Render.

## Verify before changing production DNS

Test the Worker on its assigned workers.dev address: homepage, tool directory, PDF editing/export, uploads/downloads, representative Word/Excel conversions, mobile layout, authentication, sitemap, robots.txt, canonical links and error responses. Check actual CPU consumption and errors against Workers Free limits (SSR and multipart requests are not guaranteed to fit the CPU allowance).

After the domain zone is Active and the Worker passes tests, attach the canonical production host and configure the other hostname to preserve the existing canonical redirect. Record the old Vercel DNS values before replacing conflicting records. Preserve Google verification TXT records. Keep the old Vercel deployment for rollback until production tests pass. Never cache conversion or authentication responses.

Vercel remains the default build target when LAZYPDF_DEPLOY_TARGET is not set. No live domain or hosting setting is changed by this repository commit.
