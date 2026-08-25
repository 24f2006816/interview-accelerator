import { DocumentKind, DocumentSource } from "@prisma/client";
import { z } from "zod";
import { db } from "@/server/db/client";
import { assertDatabaseConfigured } from "@/server/env";
import { normalizeText } from "@/server/services/file-parser";
export const createDocumentSchema = z.object({ kind: z.nativeEnum(DocumentKind), source: z.nativeEnum(DocumentSource), rawText: z.string().trim().min(20).max(100_000), fileName: z.string().max(255).optional(), mimeType: z.string().max(100).optional() });
export async function createDocument(userId: string, jobProfileId: string, input: z.infer<typeof createDocumentSchema>) {
  assertDatabaseConfigured();
  const profile = await db.jobProfile.findFirst({ where: { id: jobProfileId, userId }, select: { id: true } });
  if (!profile) throw new Error("NOT_FOUND");
  const rawText = normalizeText(input.rawText);
  return db.document.upsert({ where: { jobProfileId_kind: { jobProfileId, kind: input.kind } }, update: { source: input.source, rawText, approvedText: rawText, fileName: input.fileName, mimeType: input.mimeType, parseStatus: "READY", parseError: null }, create: { userId, jobProfileId, ...input, rawText, approvedText: rawText, parseStatus: "READY" } });
}
