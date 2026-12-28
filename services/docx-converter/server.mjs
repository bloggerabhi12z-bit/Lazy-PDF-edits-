import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { existsSync, accessSync, constants } from "node:fs";
import {
  mkdir,
  cp,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const execFileAsync = promisify(execFile);
import { randomUUID } from "node:crypto";

const PORT = Number(process.env.PORT || 8081);
const MAX_FILE_SIZE = 4 * 1024 * 1024;
const CONVERSION_TIMEOUT_MS = 45_000;
let activeConversion = false;
const CONVERTER_SECRET = process.env.DOCX_CONVERTER_SECRET;

const ALLOWED_ORIGINS = new Set(
  (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean),
);

function corsHeaders(origin) {
  const allowed =
    origin &&
    (ALLOWED_ORIGINS.size === 0 || ALLOWED_ORIGINS.has(origin));

  return {
    "Access-Control-Allow-Origin": allowed ? origin : "null",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Expose-Headers":
      "Content-Disposition, Content-Length",
    Vary: "Origin",
  };
}

function sendJson(res, status, body, origin) {
  const payload = JSON.stringify(body);

  res.writeHead(status, {
    ...corsHeaders(origin),
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });

  res.end(payload);
}

function sendPdf(res, pdf, filename, origin, timing) {
  const safeFilename = filename.replace(/[\r\n"\\]/g, "_");

  res.writeHead(200, {
    ...corsHeaders(origin),
    "Content-Type": "application/pdf",
    "Content-Length": pdf.length,
    "Server-Timing": `office;dur=${timing.office}, upload;dur=${timing.upload}`,
    "Content-Disposition": `attachment; filename="${safeFilename}"`,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });

  res.end(pdf);
}

function isAllowedOrigin(origin) {
  return (
    !origin ||
    ALLOWED_ORIGINS.size === 0 ||
    ALLOWED_ORIGINS.has(origin)
  );
}

function isAuthorized(req) {
  if (!CONVERTER_SECRET) return true; // no secret configured — auth disabled
  const header = req.headers["authorization"];
  const provided = header?.replace(/^Bearer\s+/i, "");
  return provided === CONVERTER_SECRET;
}

let officeCheck;
async function findLibreOffice() {
  if (!officeCheck) {
    officeCheck = probeLibreOffice().then(command => {
      if (!command) officeCheck = undefined;
      return command;
    }, error => {
      officeCheck = undefined;
      throw error;
    });
  }
  return officeCheck;
}

async function probeLibreOffice() {
  // Avoid spawning an extra LibreOffice process on a cold, CPU-limited worker.
  const commands = [process.env.LIBREOFFICE_PATH, "libreoffice", "soffice"].filter(Boolean);
  for (const command of commands) {
    const candidates = command.includes("/") ? [command] : (process.env.PATH || "/usr/bin:/bin").split(":").filter(Boolean).map(dir => join(dir, command));
    for (const path of candidates) {
      try { accessSync(path, constants.X_OK); return path; } catch { /* try next path */ }
    }
  }
  return null;
}

async function convertDocxToPdf(docx, originalName, kind = "word", layout = "original", paper = "a3", orientation = "auto") {
  const root = await mkdtemp(
    join(tmpdir(), "lazypdf-docx-"),
  );

  const profile = join(root, "profile");
  const extension = kind === "excel" ? (/\.xlsx$/i.test(originalName) ? ".xlsx" : ".xls") : kind === "powerpoint" ? ".pptx" : ".docx";
  const input = join(root, "document" + extension);
  const output = join(root, "document.pdf");

  try {
  const prepareProfile = async () => {
    if (existsSync("/opt/lazypdf-profile/user")) {
      try {
        await cp("/opt/lazypdf-profile", profile, { recursive: true });
        return;
      } catch {
        await rm(profile, { recursive: true, force: true });
      }
    }
    await mkdir(profile, { recursive: true });
  };
  const [, , libreOffice] = await Promise.all([prepareProfile(), writeFile(input, docx), findLibreOffice()]);

  if (!libreOffice) {
    const error = new Error(
      "LibreOffice is not available on the conversion worker.",
    );

    error.code = "LIBREOFFICE_UNAVAILABLE";

    throw error;
  }

    if (kind === "excel") {
      try {
        await execFileAsync("/usr/bin/python3", [fileURLToPath(new URL("./excel_layout.py", import.meta.url)), input, output, profile, layout, paper, orientation], { timeout: 45_000, maxBuffer: 1024 * 1024 });
      } catch (error) {
        if (String(error.stderr || "").includes("Office startup timeout") || String(error.stderr || "").includes("Office startup failed")) error.code = "LIBREOFFICE_UNAVAILABLE";
        else if (error.killed) error.code = "CONVERSION_TIMEOUT";
        throw error;
      }
      const { stdout } = await execFileAsync("pdftotext", [output, "-"], { timeout: 5000, maxBuffer: 16 * 1024 * 1024 });
      if (!stdout.trim()) {
        const { stdout: images } = await execFileAsync("pdfimages", ["-list", output], {
          timeout: 5000,
          maxBuffer: 1024 * 1024,
        });
        // Poppler prints column headings even for a blank PDF. Require an image row.
        if (!/^[ \t]*\d+[ \t]+\d+[ \t]+(?:image|stencil)[ \t]+/m.test(images)) {
          const error = new Error("No printable spreadsheet text or images found.");
          error.code = "PDF_NOT_GENERATED";
          throw error;
        }
      }
    } else await new Promise((resolve, reject) => {
      const args = [
        "--headless",
        "--nologo",
        "--norestore",
        "--nodefault",
        "--nofirststartwizard",
        `-env:UserInstallation=file://${profile}`,
        "--convert-to",
        kind === "powerpoint" ? "pdf:impress_pdf_Export" : "pdf:writer_pdf_Export",
        "--outdir",
        root,
        input,
      ];

      const child = spawn(libreOffice, args, {
        cwd: root,
        stdio: ["ignore", "pipe", "pipe"],
        windowsHide: true,
      });

      let stdout = "";
      let stderr = "";

      child.stdout.on("data", (chunk) => {
        stdout += chunk.toString();
      });

      child.stderr.on("data", (chunk) => {
        stderr += chunk.toString();
      });

      const timer = setTimeout(() => {
        child.kill("SIGKILL");

        const error = new Error(
          "LibreOffice conversion timed out.",
        );

        error.code = "CONVERSION_TIMEOUT";

        reject(error);
      }, CONVERSION_TIMEOUT_MS);

      child.once("error", (error) => {
        clearTimeout(timer);
        reject(error);
      });

      child.once("exit", (code, signal) => {
        clearTimeout(timer);

        if (code !== 0) {
          const error = new Error(
            stderr.trim() ||
              stdout.trim() ||
              `LibreOffice exited with code ${
                code ?? "unknown"
              }.`,
          );

          error.code = signal
            ? "CONVERSION_TERMINATED"
            : "CONVERSION_FAILED";

          reject(error);
          return;
        }

        resolve();
      });
    });

    if (!existsSync(output)) {
      const error = new Error(
        "LibreOffice completed without producing a PDF.",
      );

      error.code = "PDF_NOT_GENERATED";

      throw error;
    }

    const pdf = await readFile(output);

    if (
      pdf.length < 5 ||
      pdf.subarray(0, 5).toString() !== "%PDF-"
    ) {
      const error = new Error(
        "LibreOffice produced an invalid PDF.",
      );

      error.code = "INVALID_PDF";

      throw error;
    }

    const baseName =
      originalName
        .replace(/\.(docx|xlsx|xls|pptx)$/i, "")
        .trim() || "document";

    return {
      pdf,
      filename: `${baseName}.pdf`,
    };
  } finally {
    await rm(root, {
      recursive: true,
      force: true,
    });
  }
}

async function parseUpload(req, kind = "word") {
  const contentLength = Number(
    req.headers["content-length"] || 0,
  );

  if (
    contentLength >
    MAX_FILE_SIZE + 2 * 1024 * 1024
  ) {
    const error = new Error(
      "Request exceeds the 4 MB upload limit.",
    );

    error.code = "PAYLOAD_TOO_LARGE";

    throw error;
  }

  const request = new Request(
    `http://localhost:${PORT}/convert`,
    {
      method: "POST",
      headers: req.headers,
      body: req,
      duplex: "half",
    },
  );

  const form = await request.formData();
  const value = form.get("file");

  if (!(value instanceof File)) {
    const error = new Error(
      "No DOCX file was provided in the file field.",
    );

    error.code = "MISSING_FILE";

    throw error;
  }

  if (value.size === 0) {
    const error = new Error(
      "The uploaded file is empty.",
    );

    error.code = "EMPTY_FILE";

    throw error;
  }

  if (value.size > MAX_FILE_SIZE) {
    const error = new Error(
      "File size exceeds the 4 MB limit.",
    );

    error.code = "PAYLOAD_TOO_LARGE";

    throw error;
  }

  const name = value.name || "document.docx";

  if (!(kind === "excel" ? /\.xlsx?$/i : kind === "powerpoint" ? /\.pptx$/i : /\.docx$/i).test(name)) {
    const error = new Error(
      kind === "excel" ? "Only XLS and XLSX files are supported." : kind === "powerpoint" ? "Only PPTX files are supported." : "Only DOCX files are supported.",
    );

    error.code = "INVALID_FILE_TYPE";

    throw error;
  }

  const buffer = Buffer.from(
    await value.arrayBuffer(),
  );

  const isZip = buffer
    .subarray(0, 4)
    .equals(
      Buffer.from([
        0x50,
        0x4b,
        0x03,
        0x04,
      ]),
    );

  const isLegacyExcel = kind === "excel" && /\.xls$/i.test(name) && buffer.subarray(0, 8).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]));
  if (buffer.length < 4 || (!isZip && !isLegacyExcel)) {
    const error = new Error(
      "The uploaded file is not a valid Office document.",
    );

    error.code = "INVALID_FILE_TYPE";

    throw error;
  }

  return {
    buffer,
    name,
    layout: ["fit", "original", "width"].includes(form.get("layout")) ? form.get("layout") : "width",
    paper: ["a4", "a3", "a2", "a1", "letter"].includes(form.get("paper")) ? form.get("paper") : "a3",
    orientation: ["auto", "portrait", "landscape"].includes(form.get("orientation")) ? form.get("orientation") : "auto",
  };
}

const server = createServer(async (req, res) => {
  // Route on the pathname rather than the raw URL (which may include a query).
  const pathname = (req.url || "").split("?", 1)[0];
  const origin = req.headers.origin;

  if (!isAllowedOrigin(origin)) {
    sendJson(
      res,
      403,
      {
        error: "ORIGIN_NOT_ALLOWED",
        message: "Origin not allowed.",
      },
      origin,
    );

    return;
  }

  if (req.method === "OPTIONS") {
    res.writeHead(
      204,
      corsHeaders(origin),
    );

    res.end();

    return;
  }

  if (
    req.method === "GET" &&
    pathname === "/health"
  ) {
    const checkAuth = req.headers["x-lazypdf-check-auth"] === "1";
    if (checkAuth && !isAuthorized(req)) {
      sendJson(res, 401, { error: "UNAUTHORIZED", message: "Missing or invalid authorization." }, origin);
      return;
    }
    const libreOffice =
      await findLibreOffice();

    sendJson(
      res,
      libreOffice ? 200 : 503,
      {
        ok: Boolean(libreOffice),
        ...(checkAuth ? { busy: activeConversion } : {}),
        service: "docx-converter",
        libreOffice: libreOffice
          ? "available"
          : "unavailable",
      },
      origin,
    );

    return;
  }

  if (
    req.method !== "POST" ||
    !["/convert", "/convert-excel", "/convert-powerpoint"].includes(pathname)
  ) {
    sendJson(
      res,
      404,
      {
        error: "NOT_FOUND",
        message: "Not found.",
      },
      origin,
    );

    return;
  }

  if (!isAuthorized(req)) {
    sendJson(
      res,
      401,
      {
        error: "UNAUTHORIZED",
        message: "Missing or invalid authorization.",
      },
      origin,
    );

    return;
  }

  const started = performance.now();
  let acquired = false;
  try {
    const {
      buffer,
      name,
      layout, paper, orientation,
    } = await parseUpload(req, pathname === "/convert-excel" ? "excel" : pathname === "/convert-powerpoint" ? "powerpoint" : "word");

    if (activeConversion) {
      res.setHeader("Retry-After", "2");
      sendJson(res, 503, { error: "WORKER_BUSY", message: "The conversion service is busy. Please try again shortly." }, origin);
      return;
    }
    if (res.destroyed) return;
    activeConversion = true;
    acquired = true;
    const conversionStarted = performance.now();
    const result =
      await convertDocxToPdf(
        buffer,
        name,
        pathname === "/convert-excel" ? "excel" : pathname === "/convert-powerpoint" ? "powerpoint" : "word",
        layout, paper, orientation,
      );

    const timing = { office: Math.round(performance.now() - conversionStarted), upload: Math.round(conversionStarted - started) };
    console.info("Office conversion completed", { kind: pathname === "/convert-excel" ? "excel" : pathname === "/convert-powerpoint" ? "powerpoint" : "word", elapsedMs: Math.round(performance.now() - started), officeMs: timing.office, uploadMs: timing.upload });
    sendPdf(
      res,
      result.pdf,
      result.filename,
      origin,
      timing,
    );
  } catch (error) {
    const requestId =
      randomUUID();

    console.error(
      "Office conversion failed",
      {
        requestId,
        kind: pathname === "/convert-excel" ? "excel" : pathname === "/convert-powerpoint" ? "powerpoint" : "word",
        elapsedMs: Math.round(performance.now() - started),
        code: error?.code,
        message:
          error instanceof Error
            ? error.message
            : String(error),
      },
    );

    let status = 500;

    if (
      error?.code ===
      "PAYLOAD_TOO_LARGE"
    ) {
      status = 413;
    } else if (
      error?.code ===
      "LIBREOFFICE_UNAVAILABLE"
    ) {
      status = 503;
    } else if (
      error?.code ===
      "CONVERSION_TIMEOUT"
    ) {
      status = 504;
    } else if (
      [
        "MISSING_FILE",
        "EMPTY_FILE",
        "INVALID_FILE_TYPE",
      ].includes(error?.code)
    ) {
      status = 400;
    }

    sendJson(
      res,
      status,
      {
        error:
          error?.code ||
          "CONVERSION_FAILED",

        message: status === 413 ? "File exceeds the 4 MB limit." : status === 400 ? "Choose a valid, non-empty supported Office file." : status === 504 ? "Conversion took too long. Please try again." : "Conversion could not be completed. Please try again or choose another file.",

        requestId,
      },
      origin,
    );
  } finally {
    if (acquired) activeConversion = false;
  }
});

server.requestTimeout =
  CONVERSION_TIMEOUT_MS + 15_000;

server.headersTimeout = 30_000;
server.keepAliveTimeout = 5_000;

server.listen(PORT, () => {
  console.log(
    `LazyPDF DOCX converter listening on port ${PORT}`,
  );
});
