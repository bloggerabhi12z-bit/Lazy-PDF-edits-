// Legacy Netlify functions are not deployed with the Cloudflare Worker.
export const legacyNetlifyEnabled = import.meta.env.VITE_LAZYPDF_NETLIFY === "true";
