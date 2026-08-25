import { env } from "@/server/env";
import { objectSchema } from "@/server/ai/json-schema";
import { candidateProfileSchema, fitAssessmentSchema, roleProfileSchema, type CandidateProfileArtifact, type FitAssessment, type RoleProfile } from "@/server/ai/schemas";

export class AiProviderError extends Error { constructor(message: string, readonly code: "AI_NOT_CONFIGURED" | "AI_REQUEST_FAILED" | "AI_MALFORMED_OUTPUT") { super(message); } }
export type AiProvider = {
  analyseRole(input: { jobDescription: string }): Promise<RoleProfile>;
  analyseCandidate(input: { resume: string; jobDescription: string; role: RoleProfile }): Promise<CandidateProfileArtifact>;
  assessFit(input: { jobDescription: string; resume: string; role: RoleProfile; candidate: CandidateProfileArtifact }): Promise<FitAssessment>;
};
async function structuredResponse<T>(name: string, schema: Parameters<typeof objectSchema>[1], instructions: string, input: string): Promise<T> {
  if (!env.server.OPENAI_API_KEY) throw new AiProviderError("OPENAI_API_KEY is not configured. Add it to .env.local before running analysis.", "AI_NOT_CONFIGURED");
  const response = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${env.server.OPENAI_API_KEY}` }, body: JSON.stringify({ model: "gpt-4.1-mini", store: false, temperature: 0.1, instructions, input, text: { format: objectSchema(name, schema) } }) });
  if (!response.ok) throw new AiProviderError(`The AI service could not complete analysis (${response.status}).`, "AI_REQUEST_FAILED");
  const payload = await response.json() as { output_text?: string };
  if (!payload.output_text) throw new AiProviderError("The AI service returned no structured analysis.", "AI_MALFORMED_OUTPUT");
  try { return JSON.parse(payload.output_text) as T; } catch { throw new AiProviderError("The AI service returned malformed structured analysis.", "AI_MALFORMED_OUTPUT"); }
}
export const aiProvider: AiProvider = {
  async analyseRole({ jobDescription }) { const raw = await structuredResponse<unknown>("role_profile", roleProfileSchema, "You are a precise job-description analyst. Extract only facts supported by the supplied job description. Evidence must be short excerpts or faithful factual references from it. Do not infer unstated requirements. Return the requested JSON only.", `JOB DESCRIPTION:\n${jobDescription}`); return roleProfileSchema.parse(raw); },
  async analyseCandidate({ resume, jobDescription, role }) { const raw = await structuredResponse<unknown>("candidate_profile", candidateProfileSchema, "You are a precise resume analyst. Compare the supplied resume with the supplied role context. Extract only resume-supported facts. Absence of evidence is not a negative personal judgment. For gaps, identify only role requirements without matching resume evidence. Return the requested JSON only.", `JOB DESCRIPTION:\n${jobDescription}\n\nROLE PROFILE:\n${JSON.stringify(role)}\n\nRESUME:\n${resume}`); return candidateProfileSchema.parse(raw); },
  async assessFit({ jobDescription, resume, role, candidate }) { const raw = await structuredResponse<unknown>("fit_assessment", fitAssessmentSchema, "You assess job fit using actual resume evidence against actual role requirements. Include every critical or required skill and material expectation, plus relevant preferred skills. Use strong only for direct, credible resume evidence; partial for adjacent or limited evidence; missing when no supporting evidence exists. Never invent evidence or give a numeric score. Return the requested JSON only.", `JOB DESCRIPTION:\n${jobDescription}\n\nROLE PROFILE:\n${JSON.stringify(role)}\n\nCANDIDATE PROFILE:\n${JSON.stringify(candidate)}\n\nRESUME:\n${resume}`); return fitAssessmentSchema.parse(raw); },
};
