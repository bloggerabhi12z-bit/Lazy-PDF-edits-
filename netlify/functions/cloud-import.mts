import { z } from "zod";
import { verifyRequestOrigin } from "@netlify/identity";

const requestSchema = z.object({ url: z.string().url().max(2000) });
const allowedHosts = new Set(["drive.google.com", "www.dropbox.com", "dropbox.com"]);
const maxBytes = 50 * 1024 * 1024;

function normalizeUrl(input: string) {
  const url = new URL(input);
  if (url.protocol !== "https:" || url.username || url.password || url.port || !allowedHosts.has(url.hostname)) throw new Error("Only Google Drive and Dropbox shared links are supported.");
  if (url.hostname.includes("dropbox.com")) url.searchParams.set("dl", "1");
  const driveMatch = url.pathname.match(/\/file\/d\/([^/]+)/);
  if (url.hostname === "drive.google.com" && driveMatch?.[1]) return new URL(`https://drive.google.com/uc?export=download&id=${encodeURIComponent(driveMatch[1])}`);
  return url;
}

export default async (request: Request) => {
  if (request.method !== "POST") return Response.json({ error: "Method not allowed." }, { status: 405 });
  try { verifyRequestOrigin(request); } catch { return Response.json({ error: "Request origin rejected." }, { status: 403 }); }
  try {
    const parsed = requestSchema.safeParse(await request.json());
    if (!parsed.success) return Response.json({ error: "Enter a valid shared file URL." }, { status: 400 });
    const source = normalizeUrl(parsed.data.url);
    const signal = AbortSignal.timeout(20_000);
    let destination = source;
    let response: Response | undefined;
    for (let i = 0; i < 6; i++) {
      const host = destination.hostname;
      if (destination.protocol !== "https:" || destination.username || destination.password || destination.port ||
          !(allowedHosts.has(host) || host === "drive.usercontent.google.com" || host.endsWith(".googleusercontent.com") || host.endsWith(".dropboxusercontent.com"))) {
        throw new Error("Cloud import redirect rejected.");
      }
      response = await fetch(destination, { signal, redirect: "manual" });
      if (![301, 302, 303, 307, 308].includes(response.status)) break;
      const location = response.headers.get("location");
      await response.body?.cancel();
      if (!location || i === 5) throw new Error("Too many cloud import redirects.");
      destination = new URL(location, destination);
    }
    if (!response) throw new Error("Cloud import failed.");
    if (!response.ok) return Response.json({ error: "The shared file could not be downloaded. Check its sharing permissions." }, { status: 422 });
    const contentLength = Number(response.headers.get("content-length") ?? 0);
    if (contentLength > maxBytes) return Response.json({ error: "Cloud imports are limited to 50 MB." }, { status: 413 });
    if (!response.body) throw new Error("Empty cloud file.");
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel();
          return Response.json({ error: "Cloud imports are limited to 50 MB." }, { status: 413 });
        }
        chunks.push(value);
      }
    } finally { reader.releaseLock(); }
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    const filename = response.headers.get("content-disposition")?.match(/filename\*?=(?:UTF-8''|\")?([^";]+)/i)?.[1] ?? source.pathname.split("/").pop() ?? "cloud-file.pdf";
    return new Response(bytes, {
      headers: {
        "content-type": response.headers.get("content-type") ?? "application/octet-stream",
        "content-disposition": `attachment; filename="${decodeURIComponent(filename).replace(/[\r\n"]/g, "")}"`,
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Cloud import failed." }, { status: 400 });
  }
};
