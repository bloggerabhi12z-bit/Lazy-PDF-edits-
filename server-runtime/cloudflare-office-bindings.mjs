// Registered only by the Cloudflare Nitro build. Import the native Worker
// bindings directly rather than relying on a Node compatibility shim.
import { env } from "cloudflare:workers";

export default function installOfficeBindingReader() {
  Object.defineProperty(globalThis, "__lazyPdfOfficeBindings", {
    configurable: true,
    enumerable: false,
    value: () => ({
      DOCX_CONVERTER_URL: env.DOCX_CONVERTER_URL,
      DOCX_CONVERTER_SECRET: env.DOCX_CONVERTER_SECRET,
    }),
  });
}
