// Run after Cloudflare has deployed main: node scripts/check-production.mjs
// Optional: --office also probes Render readiness (can wake the free service).
import assert from "node:assert/strict";

const base = "https://www.lazypdf.in";
const apex = "https://lazypdf.in";
const paths = ["/", "/tools", "/jpg-to-pdf", "/compress-pdf", "/rotate-pdf",
  "/flatten-pdf", "/edit-pdf-metadata", "/blog/pdf-version-differences-explained", "/pdf-to-word", "/word-to-pdf", "/excel-to-pdf",
  "/powerpoint-to-pdf", "/edit-pdf", "/pdf-to-jpg", "/blog", "/about",
  "/contact", "/privacy-policy", "/terms-and-conditions", "/cookies"];
let failed = 0;
async function check(label, run) {
  try { await run(); console.log(`PASS ${label}`); }
  catch (error) { failed++; console.error(`FAIL ${label}: ${error.message}`); }
}
async function request(url, timeout = 20_000) {
  return fetch(url, { redirect: "manual", signal: AbortSignal.timeout(timeout),
    headers: { "User-Agent": "LazyPDF-Production-Smoke/1.0" } });
}
function attribute(tag, name) {
  return tag.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, "i"))?.[1];
}
function findTag(html, element, predicate) {
  return [...html.matchAll(new RegExp(`<${element}\\b[^>]*>`, "gi"))]
    .map(match => match[0]).find(predicate);
}
let publisher;
await check("apex redirects permanently and preserves query", async () => {
  const response = await request(`${apex}/rotate-pdf?smoke=1`);
  assert.ok([301, 308].includes(response.status), `HTTP ${response.status}`);
  assert.equal(new URL(response.headers.get("location"), apex).href, `${base}/rotate-pdf?smoke=1`);
  await response.body?.cancel();
});
for (const path of paths) {
  await check(`page ${path}`, async () => {
    const response = await request(base + path);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /text\/html/i);
    const html = await response.text();
    assert.match(html, /<title>[^<]+<\/title>/i);
    const canonical = findTag(html, "link", tag => attribute(tag, "rel") === "canonical");
    assert.equal(canonical && attribute(canonical, "href"), base + path);
    if (path === "/") {
      const meta = findTag(html, "meta", tag => attribute(tag, "name") === "google-adsense-account");
      publisher = meta && attribute(meta, "content");
      assert.match(publisher ?? "", /^ca-pub-\d{16}$/);
    }
  });
}
await check("robots.txt references canonical sitemap", async () => {
  const response = await request(`${base}/robots.txt`);
  assert.equal(response.status, 200);
  const body = await response.text();
  assert.ok(body.includes(`Sitemap: ${base}/sitemap.xml`));
  assert.doesNotMatch(body, /^Disallow:\s*\/\s*$/mi);
});
await check("sitemap lists canonical core pages", async () => {
  const response = await request(`${base}/sitemap.xml`);
  assert.equal(response.status, 200);
  const xml = await response.text();
  assert.match(xml, /<urlset\b/);
  for (const path of paths) assert.ok(xml.includes(`<loc>${base}${path}</loc>`), `Missing ${path}`);
});
// AdSense begins at the bare domain. A www-only check can miss an outage.
// Accept same-site redirects, but reject HTML fallbacks and wrong seller IDs.
for (const root of [apex, base, "http://lazypdf.in", "http://www.lazypdf.in"]) {
  await check(root + "/ads.txt matches the homepage publisher", async () => {
    assert.ok(publisher, "Homepage publisher not found");
    let url = new URL("/ads.txt", root);
    let response = await request(url);
    for (let hop = 0; response.status >= 300 && response.status < 400 && hop < 5; hop++) {
      const target = response.headers.get("location");
      await response.body?.cancel();
      assert.ok(target, "Missing redirect target");
      url = new URL(target, url);
      assert.ok([base, apex].includes(url.origin), "Unexpected redirect from ads.txt");
      response = await request(url);
    }
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /^text\/plain\b/i);
    const body = await response.text();
    const expected = ["google.com", publisher.slice(3), "DIRECT", "f08c47fec0942fa0"];
    assert.ok(body.split(/\r?\n/).some(line => {
      const fields = line.split("#")[0].split(",").map(value => value.trim());
      return fields.length === 4 && fields.every((value, i) => value === expected[i]);
    }), "Google direct seller entry missing or inconsistent");
  });
}
if (process.argv.includes("--office")) {
  await check("Office converter readiness", async () => {
    const response = await request(`${base}/api/word-to-pdf`, 60_000);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).ready, true);
  });
}
console.log(failed ? `${failed} checks failed` : "All selected checks passed");
process.exitCode = failed ? 1 : 0;
