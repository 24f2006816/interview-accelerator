import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const supportedMimeTypes = new Set(["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain"]);
const extensionMimeTypes: Record<string, string> = { pdf: "application/pdf", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", txt: "text/plain" };

export class FileParseError extends Error { constructor(message: string, readonly code: "INVALID_FILE" | "UNSUPPORTED_FILE" | "EMPTY_FILE") { super(message); } }
export function normalizeText(text: string) { return text.replace(/\u0000/g, "").replace(/\r\n?/g, "\n").replace(/[\t ]+/g, " ").replace(/\n{3,}/g, "\n\n").trim(); }
export function validateUpload(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase(); const expectedMime = extension ? extensionMimeTypes[extension] : undefined;
  if (!expectedMime || (!supportedMimeTypes.has(file.type) && file.type !== "")) throw new FileParseError("Upload a PDF, DOCX, or TXT file.", "UNSUPPORTED_FILE");
  if (file.size === 0) throw new FileParseError("The uploaded file is empty.", "EMPTY_FILE");
  if (file.size > MAX_UPLOAD_BYTES) throw new FileParseError("Files must be 8 MB or smaller.", "INVALID_FILE");
  return expectedMime;
}
export async function extractUploadedText(file: File) {
  const mimeType = validateUpload(file); const buffer = Buffer.from(await file.arrayBuffer()); let text: string;
  if (mimeType === "text/plain") text = buffer.toString("utf8");
  else if (mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") text = (await mammoth.extractRawText({ buffer })).value;
  else { const parser = new PDFParse({ data: buffer }); try { text = (await parser.getText()).text; } finally { await parser.destroy(); } }
  const normalized = normalizeText(text);
  if (normalized.length < 20) throw new FileParseError("We could not extract enough readable text from this file. Try pasting the text instead.", "EMPTY_FILE");
  return { text: normalized, mimeType };
}
