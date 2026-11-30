declare module "@wasm-zoo/qpdf" {
  export type QpdfFile = { name: string; data: Uint8Array };
  export interface QpdfEngine {
    exec(args: string[], options: { files: QpdfFile[]; outputs: string[] }): Promise<{ files: QpdfFile[] }>;
    dispose(): void;
  }
  export function load(): Promise<QpdfEngine>;
}
