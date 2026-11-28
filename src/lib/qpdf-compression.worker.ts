import { load } from "@wasm-zoo/qpdf";

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<{ input: ArrayBuffer; images: boolean }>) => void) | null;
  postMessage(message: unknown, transfer?: Transferable[]): void;
};
scope.onmessage = async ({ data }) => {
  let qpdf: Awaited<ReturnType<typeof load>> | undefined;
  try {
    qpdf = await load();
    const args = ["--object-streams=generate", "--compress-streams=y", "--recompress-flate", "--compression-level=9"];
    if (data.images) args.push("--optimize-images");
    const result = await qpdf.exec([...args, "/input.pdf", "/output.pdf"], {
      files: [{ name: "/input.pdf", data: new Uint8Array(data.input) }],
      outputs: ["/output.pdf"],
    });
    const output = result.files[0]?.data;
    if (!output?.length) throw new Error("QPDF returned no output");
    const bytes = Uint8Array.from(output);
    if (new TextDecoder().decode(bytes.subarray(0, 5)) !== "%PDF-") throw new Error("Invalid QPDF output");
    scope.postMessage({ bytes: bytes.buffer }, [bytes.buffer]);
  } catch (error) {
    console.warn("Single-thread QPDF execution failed", error);
    scope.postMessage({ error: "Single-thread QPDF could not complete" });
  } finally {
    try { qpdf?.dispose(); } catch { /* Best-effort cleanup. */ }
  }
};
