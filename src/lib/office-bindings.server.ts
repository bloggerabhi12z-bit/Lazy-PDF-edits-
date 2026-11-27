import { AsyncLocalStorage } from "node:async_hooks";

type OfficeBindings = { DOCX_CONVERTER_URL?: string; DOCX_CONVERTER_SECRET?: string };
type RuntimeRequest = Request & { runtime?: { cloudflare?: { env?: OfficeBindings } } };
const storage = new AsyncLocalStorage<OfficeBindings>();

function readBindings(value: unknown): OfficeBindings {
  if (!value || typeof value !== "object") return {};
  const env = value as Record<string, unknown>;
  return {
    ...(typeof env.DOCX_CONVERTER_URL === "string" ? { DOCX_CONVERTER_URL: env.DOCX_CONVERTER_URL } : {}),
    ...(typeof env.DOCX_CONVERTER_SECRET === "string" ? { DOCX_CONVERTER_SECRET: env.DOCX_CONVERTER_SECRET } : {}),
  };
}

export function withOfficeBindings<T>(request: Request, env: unknown, callback: () => T): T {
  return storage.run({
    ...readBindings(env),
    ...readBindings((request as RuntimeRequest).runtime?.cloudflare?.env),
  }, callback);
}

export function officeBindings(request: Request): OfficeBindings {
  // Nitro's request runtime is preferred over a possibly bundled process shim.
  // The request-scoped store also survives a request clone by TanStack Start.
  const runtime = globalThis as typeof globalThis & { __lazyPdfOfficeBindings?: () => OfficeBindings };
  return {
    ...readBindings(process.env),
    ...readBindings(globalThis.process?.env),
    ...storage.getStore(),
    ...readBindings((request as RuntimeRequest).runtime?.cloudflare?.env),
    ...readBindings(runtime.__lazyPdfOfficeBindings?.()),
  };
}
