# AdSense launch checklist

## Before submitting
- Confirm both root and www HTTPS hostnames resolve on multiple networks. Preserve the existing www canonical URLs.
- Confirm Search Console live tests, sitemap, and public pages work.
- Contact address confirmed by the owner: bloggerabhi12z@gmail.com. Verify mail delivery and monitor the inbox.
- Review the existing blog posts for accurate instructions, original value, ownership and genuine attribution; verify ready tools with representative documents. Keep upcoming tools out of ad inventory.
- The site now uses opt-in basic Google Analytics consent: no app-managed GA script before consent, decline/allow equally available, footer Privacy choices, ad consent signals denied. This is not a certified advertising CMP. Test in DevTools (fresh visitor, decline, accept, revoke, cross-tab choice); in GA4 review enhanced measurement, disable automatic history page changes if manual page_view events are used, and disable form interactions or other collection of potentially sensitive information. Check Cloudflare dashboard for separately injected Web Analytics and evaluate its privacy settings separately.
- Configure Google's certified advertising CMP in AdSense > Privacy & messaging > European regulations > Create message. Select lazypdf.in, privacy policy URL https://www.lazypdf.in/privacy-policy, consent/decline/manage options where offered, publish after reviewing. Review applicable US state privacy messages and other local requirements. Confirm consent mode integration and avoid conflicting consent signals before enabling ads. Test using Google's preview and Tag Assistant. Keep ads disabled until approval and consent configuration are verified.
- Confirm the policy text reflects actual practices, including service providers and any changes when ads are enabled.

## Verification and review

- The site publishes a Google AdSense verification meta tag and the matching direct seller record in `public/ads.txt`. Run `node scripts/check-production.mjs` after deployment. It checks both domains over HTTP and HTTPS.
- In AdSense, compare the publisher ID with the entry shown at https://lazypdf.in/ads.txt. If the account matches and the status is stale, use Sites → lazypdf.in → Check for updates if offered. Avoid removing the site or rewriting a valid file while waiting for a crawl.
- Complete account tasks and request review from the site details page. Review status and ads.txt authorization are separate checks. Wait for Ready before serving ads.

## Initial ad placement after approval and consent configuration
- Prefer manually placed, responsive ad units within substantial public informational content (homepage and reviewed blog guides first).
- Keep ads off the document editor, authenticated workspace, file selection/processing/result screens, error pages, and unfinished or low-content pages. For tool pages, evaluate separately only after a privacy and placement review.
- Do not use interstitials, download-like ads, overlays on controls, or ads that prevent access to the free tools. Do not use document contents, file names or previews for targeting.
- Reserve space to reduce layout shifts, defer unnecessary third-party scripts, monitor mobile performance and accidental clicks, never click your own ads or ask visitors to click them.
- Keep Auto ads off initially and assess placements manually.
- The verification tag and seller record do not request or display ads.

Official references:
https://support.google.com/adsense/answer/9724
https://support.google.com/adsense/answer/12131223
https://support.google.com/adsense/answer/12171612
https://support.google.com/adsense/answer/13554116
https://support.google.com/adsense/answer/10502938
