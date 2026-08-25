import { z } from "zod";

const evidenceSchema = z.string().trim().min(1).max(500);
const namedItemSchema = z.object({ name: z.string().trim().min(1).max(160), evidence: z.array(evidenceSchema).max(3) });

export const roleProfileSchema = z.object({
  roleTitle: z.string().trim().min(1).max(200),
  keyResponsibilities: z.array(namedItemSchema).min(1).max(12),
  requiredSkills: z.array(z.object({ ...namedItemSchema.shape, importance: z.enum(["critical", "required"]) })).max(20),
  preferredSkills: z.array(namedItemSchema).max(15), technicalCompetencies: z.array(namedItemSchema).max(15), behaviouralCompetencies: z.array(namedItemSchema).max(12), experienceExpectations: z.array(namedItemSchema).max(10), keywords: z.array(z.string().trim().min(1).max(80)).max(30), importantConcepts: z.array(namedItemSchema).max(15), qualifications: z.array(namedItemSchema).max(10),
});
export const candidateProfileSchema = z.object({
  skills: z.array(namedItemSchema).max(30),
  relevantExperience: z.array(z.object({ title: z.string().min(1).max(160), organisation: z.string().max(160).optional(), summary: z.string().min(1).max(700), evidence: z.array(evidenceSchema).max(3) })).max(12),
  relevantProjects: z.array(z.object({ name: z.string().min(1).max(160), summary: z.string().min(1).max(700), technologies: z.array(z.string().min(1).max(80)).max(15), evidence: z.array(evidenceSchema).max(3) })).max(12),
  achievements: z.array(namedItemSchema).max(15), strengths: z.array(namedItemSchema).max(15), missingSkills: z.array(namedItemSchema).max(15), weakAreas: z.array(namedItemSchema).max(15), claimsToProbe: z.array(z.object({ claim: z.string().min(1).max(500), reason: z.string().min(1).max(400), evidence: z.array(evidenceSchema).min(1).max(2) })).max(15), preparationAreas: z.array(namedItemSchema).max(15),
});
export const fitMatchSchema = z.object({ requirement: z.string().trim().min(1).max(160), category: z.enum(["required_skill", "preferred_skill", "technical_competency", "experience", "behavioural_competency", "qualification"]), importance: z.enum(["critical", "required", "preferred"]), match: z.enum(["strong", "partial", "missing"]), resumeEvidence: z.array(evidenceSchema).max(3), explanation: z.string().trim().min(1).max(500) });
export const fitAssessmentSchema = z.object({ matches: z.array(fitMatchSchema).min(1).max(50) });
export type RoleProfile = z.infer<typeof roleProfileSchema>;
export type CandidateProfileArtifact = z.infer<typeof candidateProfileSchema>;
export type FitMatch = z.infer<typeof fitMatchSchema>;
export type FitAssessment = z.infer<typeof fitAssessmentSchema>;
