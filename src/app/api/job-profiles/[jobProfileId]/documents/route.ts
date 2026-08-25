import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/server/auth/current-user";
import { apiError, unauthorized } from "@/server/http";
import { createDocument, createDocumentSchema } from "@/server/services/document-service";
export async function POST(request: NextRequest, { params }: { params: Promise<{ jobProfileId: string }> }) { const user = await getCurrentUser(request); if (!user) return unauthorized(); try { const { jobProfileId } = await params; const input = createDocumentSchema.parse(await request.json()); return NextResponse.json({ data: await createDocument(user.id, jobProfileId, input) }, { status: 201 }); } catch (error) { return apiError(error); } }
