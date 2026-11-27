// A single server-side conversion attempt. Explicit busy/startup errors can
// be retried by the browser, outside the serverless invocation deadline.
export async function requestOfficeConversion(url: string, form: FormData, secret?: string, clientSignal?: AbortSignal): Promise<Response> {
  const timeout = AbortSignal.timeout(53_000);
  const signal = clientSignal ? AbortSignal.any([clientSignal, timeout]) : timeout;
  return fetch(url, { method: "POST", body: form, headers: secret ? { Authorization: `Bearer ${secret}` } : undefined, signal });
}

export async function officeConversionFailure(response: Response): Promise<Response> {
  const body: { error?: string; requestId?: string } = await response.json().catch(() => ({}));
  const code = typeof body?.error === "string" ? body.error : "";
  const requestId = typeof body?.requestId === "string" && /^[a-f0-9-]{36}$/i.test(body.requestId) ? body.requestId : undefined;
  const retryable = response.status === 503 && ["WORKER_BUSY", "LIBREOFFICE_UNAVAILABLE"].includes(code);
  const status = response.status === 401 || response.status === 403 ? 503 : response.status;
  const message = response.status === 401 || response.status === 403
    ? "The conversion service is not configured correctly. Please contact support."
    : code === "WORKER_BUSY" ? "The conversion service is busy. Please try again shortly."
    : code === "LIBREOFFICE_UNAVAILABLE" ? "The conversion engine is still starting. Please try again shortly."
    : status === 413 ? "The document exceeds the conversion size limit."
    : status === 400 ? "Choose a valid, non-empty supported Office document."
    : status === 504 ? "Conversion took too long. Please try again."
    : code === "PDF_NOT_GENERATED" ? "The conversion engine could not open or export this document. Check that it opens normally and is not password-protected."
    : "The conversion service could not complete this document. Please try again.";
  console.warn("Office worker failure", { status: response.status, code: code || "UPSTREAM_ERROR", requestId });
  return Response.json({ error: retryable ? code : "CONVERSION_FAILED", message, retryable, requestId }, { status, headers: { "Cache-Control": "no-store", ...(retryable ? { "Retry-After": "3" } : {}) } });
}

export async function officeReadiness(request: Request): Promise<Response> {
  const reply = (ready: boolean, reason: string, status: number) =>
    Response.json({ ready, reason }, { status, headers: { "Cache-Control": "no-store" } });
  const configured = process.env.DOCX_CONVERTER_URL?.trim();
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(new URL(request.url).hostname);
  if (!configured && !local) return reply(false, "CONFIG_MISSING", 503);
  const base = (configured || "http://localhost:8081").replace(/\/+$/, "");
  try {
    const parsed = new URL(base);
    if (!["https:", "http:"].includes(parsed.protocol) || (!local && parsed.protocol !== "https:") || parsed.username || parsed.password || parsed.search || parsed.hash) {
      return reply(false, "CONFIG_INVALID", 503);
    }
  } catch {
    return reply(false, "CONFIG_INVALID", 503);
  }
  try {
    // A Render cold start can exceed the old 25-second health timeout.
    const response = await fetch(base + "/health", { signal: AbortSignal.any([request.signal, AbortSignal.timeout(52_000)]), cache: "no-store" });
    if (!response.ok) {
      await response.body?.cancel().catch(() => {});
      return reply(false, response.status === 401 || response.status === 403 ? "HEALTH_ACCESS_DENIED" : response.status === 404 ? "HEALTH_NOT_FOUND" : "UPSTREAM_NOT_READY", 503);
    }
    const body = await response.json().catch(() => null);
    return body?.ok === true ? reply(true, "READY", 200) : reply(false, "UPSTREAM_NOT_READY", 503);
  } catch (error) {
    const reason = error instanceof Error && error.name === "TimeoutError" ? "STARTUP_TIMEOUT" : "UPSTREAM_UNREACHABLE";
    console.warn("Office readiness failed", { reason });
    return reply(false, reason, 503);
  }
}

// Inspect only the PDF signature, then forward the original chunks without
// assembling another full PDF in the edge Worker's memory.
export async function officePdfBody(response: Response): Promise<ReadableStream<Uint8Array> | null> {
  if (!response.body) return null;
  const reader = response.body.getReader();
  const initial: Uint8Array[] = [];
  const signature = [37, 80, 68, 70, 45]; // %PDF-
  let matched = 0;
  try {
    while (matched < signature.length) {
      const { done, value } = await reader.read();
      if (done) {
        reader.releaseLock();
        return null;
      }
      if (!value.length) continue;
      initial.push(value);
      for (let i = 0; i < value.length && matched < signature.length; i++, matched++) {
        if (value[i] !== signature[matched]) {
          await reader.cancel().catch(() => {});
          reader.releaseLock();
          return null;
        }
      }
    }
  } catch (error) {
    reader.releaseLock();
    throw error;
  }
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (initial.length) {
        controller.enqueue(initial.shift()!);
        return;
      }
      try {
        const { done, value } = await reader.read();
        if (done) {
          reader.releaseLock();
          controller.close();
        } else controller.enqueue(value);
      } catch (error) {
        reader.releaseLock();
        controller.error(error);
      }
    },
    async cancel(reason) {
      try { await reader.cancel(reason); } finally { reader.releaseLock(); }
    },
  });
}
