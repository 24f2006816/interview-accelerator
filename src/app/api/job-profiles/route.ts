import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/server/auth/current-user";
import { apiError, unauthorized } from "@/server/http";
import { createJobProfile, createJobProfileSchema, listJobProfiles } from "@/server/services/job-profile-service";
export async function GET(request: NextRequest) { const user = await getCurrentUser(request); if (!user) return unauthorized(); try { return NextResponse.json({ data: await listJobProfiles(user.id) }); } catch (error) { return apiError(error); } }
export async function POST(request: NextRequest) { const user = await getCurrentUser(request); if (!user) return unauthorized(); try { const input = createJobProfileSchema.parse(await request.json()); return NextResponse.json({ data: await createJobProfile(user.id, input) }, { status: 201 }); } catch (error) { return apiError(error); } }
