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

export async function officeReadiness(): Promise<Response> {
  try {
    const base = (process.env.DOCX_CONVERTER_URL || "http://localhost:8081").replace(/\/+$/, "");
    const response = await fetch(base + "/health", { signal: AbortSignal.timeout(25_000), cache: "no-store" });
    const ready = response.ok && (await response.json()).ok === true;
    return Response.json({ ready }, { status: ready ? 200 : 503, headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ ready: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
