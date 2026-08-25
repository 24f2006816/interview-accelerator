import { Prisma } from "@prisma/client";
import { aiProvider, AiProviderError, type AiProvider } from "@/server/ai/provider";
import { db } from "@/server/db/client";
import { assertDatabaseConfigured } from "@/server/env";
import { calculateJobFit } from "@/server/services/job-fit-engine";

export class AnalysisError extends Error { constructor(message: string, readonly code: "NOT_FOUND" | "INPUT_INCOMPLETE" | "ANALYSIS_FAILED") { super(message); } }
export async function runAnalysis(userId: string, jobProfileId: string, provider: AiProvider = aiProvider) {
  assertDatabaseConfigured();
  const workspace = await db.jobProfile.findFirst({ where: { id: jobProfileId, userId }, include: { documents: true } });
  if (!workspace) throw new AnalysisError("Workspace not found.", "NOT_FOUND");
  const jd = workspace.documents.find((document) => document.kind === "JD")?.approvedText;
  const resume = workspace.documents.find((document) => document.kind === "RESUME")?.approvedText;
  if (!jd || !resume) throw new AnalysisError("Add reviewed job-description and resume text before starting analysis.", "INPUT_INCOMPLETE");
  const analysisJob = await db.analysisJob.create({ data: { userId, jobProfileId, kind: "ANALYSIS", status: "RUNNING", attempts: 1, startedAt: new Date() } });
  await db.jobProfile.update({ where: { id: workspace.id }, data: { status: "ANALYSING" } });
  try {
    const role = await provider.analyseRole({ jobDescription: jd });
    const candidate = await provider.analyseCandidate({ resume, jobDescription: jd, role });
    const fit = calculateJobFit(await provider.assessFit({ resume, jobDescription: jd, role, candidate }));
    const result = await db.$transaction(async (tx) => {
      const candidateRecord = await tx.candidateProfile.create({ data: { userId, jobProfileId, resumeDocumentId: workspace.documents.find((document) => document.kind === "RESUME")!.id, profile: candidate as Prisma.InputJsonValue } });
      const fitRecord = await tx.fitAnalysis.create({ data: { userId, jobProfileId, candidateProfileId: candidateRecord.id, score: fit.score, matchLevel: fit.matchLevel, analysis: fit as Prisma.InputJsonValue, model: "gpt-4.1-mini", promptVersion: "phase-2-v1" } });
      await tx.jobProfile.update({ where: { id: jobProfileId }, data: { status: "ANALYSED", roleTitle: role.roleTitle, roleProfile: role as Prisma.InputJsonValue } });
      await tx.analysisJob.update({ where: { id: analysisJob.id }, data: { status: "COMPLETED", completedAt: new Date() } });
      return { role, candidate, fit, fitAnalysisId: fitRecord.id };
    });
    return result;
  } catch (error) {
    await db.$transaction([db.jobProfile.update({ where: { id: workspace.id }, data: { status: "FAILED" } }), db.analysisJob.update({ where: { id: analysisJob.id }, data: { status: "FAILED", errorCode: error instanceof AiProviderError ? error.code : "ANALYSIS_FAILED", completedAt: new Date() } })]);
    if (error instanceof AnalysisError || error instanceof AiProviderError) throw error;
    throw new AnalysisError("Analysis could not be completed. Please retry.", "ANALYSIS_FAILED");
  }
}
export async function getAnalysis(userId: string, jobProfileId: string) {
  assertDatabaseConfigured();
  const workspace = await db.jobProfile.findFirst({ where: { id: jobProfileId, userId }, include: { candidateProfiles: { orderBy: { createdAt: "desc" }, take: 1 }, fitAnalyses: { orderBy: { createdAt: "desc" }, take: 1 }, documents: { select: { id: true, kind: true, parseStatus: true, fileName: true, updatedAt: true } }, analysisJobs: { orderBy: { createdAt: "desc" }, take: 1 } } });
  if (!workspace) throw new AnalysisError("Workspace not found.", "NOT_FOUND");
  return { jobProfile: { id: workspace.id, name: workspace.name, status: workspace.status, roleTitle: workspace.roleTitle }, documents: workspace.documents, role: workspace.roleProfile, candidate: workspace.candidateProfiles[0]?.profile ?? null, fit: workspace.fitAnalyses[0] ? { score: workspace.fitAnalyses[0].score, matchLevel: workspace.fitAnalyses[0].matchLevel, analysis: workspace.fitAnalyses[0].analysis } : null, latestJob: workspace.analysisJobs[0] ?? null };
}
