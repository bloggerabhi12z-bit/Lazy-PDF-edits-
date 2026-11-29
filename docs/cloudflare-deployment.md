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

## Authentication checklist

- Build variables must include the existing Supabase project URL and either its public publishable key (VITE_SUPABASE_PUBLISHABLE_KEY) or legacy anon key (VITE_SUPABASE_ANON_KEY). Runtime variables alone do not configure the Vite browser bundle. Redeploy after saving.
- Supabase Authentication > URL Configuration: set Site URL to https://www.lazypdf.in and allow the exact redirects https://www.lazypdf.in/dashboard and https://lazypdf.in/dashboard. Keep existing valid callbacks during migration.
- Enable and configure Google/GitHub separately in Supabase Authentication > Providers, with the provider's authorized callback set to the actual Supabase project /auth/v1/callback URL. Email login and signup require email provider configuration; confirmation and recovery require working mail delivery.
- Never expose service-role, secret keys, or OAuth client secrets in VITE variables or Git. Auth is optional; the site continues to work if configuration is missing.
- Verify email sign-up, email confirmation, sign-in, password reset, both configured OAuth providers, and sign-out on the actual production deployment. In-app browsers may block Google OAuth; use Safari or Chrome.

## Firebase authentication migration (release candidate)

Use the Spark plan; do not enable paid Identity Platform or phone/SMS authentication. Create a Firebase project, register a web app and enable Email/Password and Google under Authentication > Sign-in method. Add lazypdf.in and www.lazypdf.in to Authorized domains. Use the web app config's apiKey, authDomain, projectId and appId as VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID and VITE_FIREBASE_APP_ID in Cloudflare build variables. GitHub is optional and hidden unless VITE_FIREBASE_GITHUB_ENABLED=true and its provider is configured. Do not commit admin/service account credentials. Firebase handles email actions with its hosted handlers; use /dashboard as the continue URL. Test OAuth popup behavior on mobile Safari and Chrome, verification, reset, persistence and logout. Authentication only; no Firestore, Storage, hosting or paid service required. Existing Supabase accounts and sessions are not automatically migrated. Inventory users, decide migration/reset and preserve old backend before switching. The draft adds an SDK dependency; regenerate and commit package-lock.json with npm install before npm ci, build and browser tests. Do not deploy or merge until these prerequisites are complete. Update public privacy disclosures before cutover.

Firebase project: lazypdf-41871. The owner confirmed Google and email/password are enabled and both production domains have been added. Build-variable configuration and live tests remain required. Keep Firebase Analytics disabled in application code to retain the existing consent-controlled GA4 setup. The CI workflow generates a lockfile artifact before running the build; commit the generated lockfile to the migration branch before merging.

### Production Firebase public configuration
LazyPDF now includes the registered lazypdf-41871 public web-app configuration as its default. The four VITE_FIREBASE variables are optional as a complete override; incomplete or malformed overrides use the default rather than disabling the login form. No administrative credentials are embedded. Restrict the browser key to the Firebase APIs the app requires and retain the authorized-domain configuration. Verify production Google and email/password sign-in after deployment.
