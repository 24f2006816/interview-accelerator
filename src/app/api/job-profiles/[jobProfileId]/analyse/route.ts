import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/server/auth/current-user";
import { apiError, unauthorized } from "@/server/http";
import { getAnalysis, runAnalysis } from "@/server/services/analysis-service";
export async function GET(request: NextRequest, { params }: { params: Promise<{ jobProfileId: string }> }) { const user = await getCurrentUser(request); if (!user) return unauthorized(); try { const { jobProfileId } = await params; return NextResponse.json({ data: await getAnalysis(user.id, jobProfileId) }); } catch (error) { return apiError(error); } }
export async function POST(request: NextRequest, { params }: { params: Promise<{ jobProfileId: string }> }) { const user = await getCurrentUser(request); if (!user) return unauthorized(); try { const { jobProfileId } = await params; return NextResponse.json({ data: await runAnalysis(user.id, jobProfileId) }); } catch (error) { return apiError(error); } }
