# AdSense launch checklist

## Before submitting
- Confirm both root and www HTTPS hostnames resolve on multiple networks. Preserve the existing www canonical URLs.
- Confirm Search Console live tests, sitemap, and public pages work.
- Contact address confirmed by the owner: bloggerabhi12z@gmail.com. Verify mail delivery and monitor the inbox.
- Review the existing blog posts for accurate instructions, original value, ownership and genuine attribution; verify ready tools with representative documents. Keep upcoming tools out of ad inventory.
- The site now uses opt-in basic Google Analytics consent: no app-managed GA script before consent, decline/allow equally available, footer Privacy choices, ad consent signals denied. This is not a certified advertising CMP. Test in DevTools (fresh visitor, decline, accept, revoke, cross-tab choice); in GA4 review enhanced measurement, disable automatic history page changes if manual page_view events are used, and disable form interactions or other collection of potentially sensitive information. Check Cloudflare dashboard for separately injected Web Analytics and evaluate its privacy settings separately.
- Configure Google's certified advertising CMP in AdSense > Privacy & messaging > European regulations > Create message. Select lazypdf.in, privacy policy URL https://www.lazypdf.in/privacy-policy, consent/decline/manage options where offered, publish after reviewing. Review applicable US state privacy messages and other local requirements. Confirm consent mode integration and avoid conflicting consent signals before enabling ads. Test using Google's preview and Tag Assistant. Keep ads disabled until approval and consent configuration are verified.
- Confirm the policy text reflects actual practices, including service providers and any changes when ads are enabled.

## Verification (no ad-serving script needed for this step)
- In AdSense add lazypdf.in and obtain the real publisher ID and verification instructions.
- Use Google's verification meta tag or ads.txt method as offered. Do not publish placeholder IDs. If using ads.txt, publish the exact authorized seller line provided in the account at /ads.txt, and verify crawler access on the root and www hostnames.
- Request review. Do not claim approval until Sites shows Ready.

## Initial ad placement after approval and consent configuration
- Prefer manually placed, responsive ad units within substantial public informational content (homepage and reviewed blog guides first).
- Keep ads off the document editor, authenticated workspace, file selection/processing/result screens, error pages, and unfinished or low-content pages. For tool pages, evaluate separately only after a privacy and placement review.
- Do not use interstitials, download-like ads, overlays on controls, or ads that prevent access to the free tools. Do not use document contents, file names or previews for targeting.
- Reserve space to reduce layout shifts, defer unnecessary third-party scripts, monitor mobile performance and accidental clicks, never click your own ads or ask visitors to click them.
- Keep Auto ads off initially and assess placements manually.
- No advertising script or placeholder ads.txt is installed by this preparation change.

Official references:
https://support.google.com/adsense/answer/9724
https://support.google.com/adsense/answer/12131223
https://support.google.com/adsense/answer/12171612
https://support.google.com/adsense/answer/13554116
https://support.google.com/adsense/answer/10502938
