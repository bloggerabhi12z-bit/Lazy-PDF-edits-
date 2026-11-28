// QPDF 0.1.0 ships JavaScript and WASM without TypeScript declarations.
// @ts-ignore -- upstream package does not declare types
import createQpdf from "qpdf-wasm";
import wasmUrl from "qpdf-wasm/qpdf.wasm?url";

type Module = {
  FS: { writeFile(path: string, bytes: Uint8Array): void; readFile(path: string): Uint8Array };
  callMain(args: string[]): number | void;
};
const scope = self as unknown as {
  onmessage: ((event: MessageEvent<{ input: ArrayBuffer; images: boolean }>) => void) | null;
  postMessage(message: unknown, transfer?: Transferable[]): void;
};
scope.onmessage = async ({ data }) => {
  try {
    const qpdf = await createQpdf({ noInitialRun: true, locateFile: (name: string) => name.endsWith(".wasm") ? wasmUrl : name }) as Module;
    if (!qpdf.FS || typeof qpdf.callMain !== "function") throw new Error("Unsupported QPDF module API");
    qpdf.FS.writeFile("/input.pdf", new Uint8Array(data.input));
    const args = ["--object-streams=generate", "--compress-streams=y", "--recompress-flate", "--compression-level=9"];
    if (data.images) args.push("--optimize-images");
    const code = qpdf.callMain([...args, "/input.pdf", "/output.pdf"]);
    if (typeof code === "number" && code !== 0 && code !== 3) throw new Error("QPDF could not optimize this document");
    const bytes = Uint8Array.from(qpdf.FS.readFile("/output.pdf"));
    scope.postMessage({ bytes: bytes.buffer }, [bytes.buffer]);
  } catch {
    scope.postMessage({ error: "Advanced compression unavailable" });
  }
};
