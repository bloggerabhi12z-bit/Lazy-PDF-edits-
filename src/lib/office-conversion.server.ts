// Share one deadline across attempts. Only retry explicit temporary upstream
// failures; never retry a timeout (the worker may still be converting).
export async function requestOfficeConversion(url: string, form: FormData, secret?: string, clientSignal?: AbortSignal): Promise<Response> {
  const deadline = Date.now() + 53_000;
  const headers = secret ? { Authorization: `Bearer ${secret}` } : undefined;
  for (let attempt = 0; ; attempt++) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) throw new DOMException("Conversion timed out", "TimeoutError");
    const timeout = AbortSignal.timeout(remaining);
    const signal = clientSignal ? AbortSignal.any([clientSignal, timeout]) : timeout;
    const response = await fetch(url, { method: "POST", body: form, headers, signal });
    if (attempt !== 0 || ![502, 503].includes(response.status) || deadline - Date.now() < 12_000 || clientSignal?.aborted) return response;
    // Do not retry a rate-limited or invalid document, or a response with a
    // Retry-After instruction longer than our request budget.
    const retryAfter = response.headers.get("retry-after");
    if (retryAfter !== null && (!/^\d+$/.test(retryAfter) || Number(retryAfter) > 2)) return response;
    await response.body?.cancel();
    console.info("Office conversion retry", { status: response.status });
    await new Promise(resolve => setTimeout(resolve, Math.max(1000, Number(retryAfter || 0) * 1000)));
  }
}

// A user-initiated readiness probe sends no document data.
export async function officeReadiness(): Promise<Response> {
  try {
    const base = process.env.DOCX_CONVERTER_URL || "http://localhost:8081";
    const response = await fetch(base.replace(/\/$/, "") + "/health", { signal: AbortSignal.timeout(53_000), cache: "no-store" });
    const ready = response.ok && (await response.json()).ok === true;
    return Response.json({ ready }, { status: ready ? 200 : 503, headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ ready: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
