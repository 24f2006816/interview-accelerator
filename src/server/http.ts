import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AnalysisError } from "@/server/services/analysis-service";
import { AiProviderError } from "@/server/ai/provider";
import { FileParseError } from "@/server/services/file-parser";
export function apiError(error: unknown) {
  if (error instanceof ZodError) return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Please check the submitted fields.", details: error.flatten() } }, { status: 400 });
  if (error instanceof FileParseError) return NextResponse.json({ error: { code: error.code, message: error.message } }, { status: 400 });
  if (error instanceof AnalysisError) return NextResponse.json({ error: { code: error.code, message: error.message } }, { status: error.code === "NOT_FOUND" ? 404 : 422 });
  if (error instanceof AiProviderError) return NextResponse.json({ error: { code: error.code, message: error.message } }, { status: error.code === "AI_NOT_CONFIGURED" ? 503 : 502 });
  if (error instanceof Error && error.message.includes("DATABASE_URL")) return NextResponse.json({ error: { code: "CONFIGURATION_REQUIRED", message: error.message } }, { status: 503 });
  return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." } }, { status: 500 });
}
export function unauthorized() { return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "Please sign in to continue." } }, { status: 401 }); }
