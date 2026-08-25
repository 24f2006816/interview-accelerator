import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/server/auth/current-user";
import { apiError, unauthorized } from "@/server/http";
import { createDocument } from "@/server/services/document-service";
import { extractUploadedText } from "@/server/services/file-parser";
import { z } from "zod";
export const runtime = "nodejs";
const kindSchema = z.enum(["JD", "RESUME"]);
export async function POST(request: NextRequest, { params }: { params: Promise<{ jobProfileId: string }> }) { const user = await getCurrentUser(request); if (!user) return unauthorized(); try { const form = await request.formData(); const file = form.get("file"); const kind = kindSchema.parse(form.get("kind")); if (!(file instanceof File)) return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Choose a file to upload." } }, { status: 400 }); const parsed = await extractUploadedText(file); const { jobProfileId } = await params; const document = await createDocument(user.id, jobProfileId, { kind, source: "UPLOAD", rawText: parsed.text, fileName: file.name, mimeType: parsed.mimeType }); return NextResponse.json({ data: { document: { id: document.id, kind: document.kind, fileName: document.fileName, parseStatus: document.parseStatus }, extractedTextLength: parsed.text.length } }, { status: 201 }); } catch (error) { return apiError(error); } }
