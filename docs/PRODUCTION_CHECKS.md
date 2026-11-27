# Production release checks

Before promoting changes, run `npm ci`, `npm run build`, `npm run typecheck` and `npm run lint`. Run browser tests against a configured local or staging URL. Verify Word conversion environment variables and worker authentication. Test compression with scanned and text PDFs, check original-file fallback and verify output opens. Check mobile memory, redaction, signing, cloud imports and privacy disclosures. Do not claim full tool compatibility or security until verified.
