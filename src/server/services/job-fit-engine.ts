import type { FitAssessment, FitMatch } from "@/server/ai/schemas";

const importanceWeight = { critical: 3, required: 2, preferred: 1 } as const;
const matchValue = { strong: 1, partial: 0.5, missing: 0 } as const;
export function calculateJobFit(assessment: FitAssessment) {
  const totalWeight = assessment.matches.reduce((sum, item) => sum + importanceWeight[item.importance], 0);
  if (totalWeight === 0) throw new Error("No weighted requirements were returned for job-fit calculation.");
  const score = Math.round(100 * assessment.matches.reduce((sum, item) => sum + importanceWeight[item.importance] * matchValue[item.match], 0) / totalWeight);
  const byMatch = (match: FitMatch["match"]) => assessment.matches.filter((item) => item.match === match);
  return { score, matchLevel: score >= 80 ? "Strong Match" : score >= 65 ? "Good Match" : score >= 45 ? "Developing Match" : "Limited Match", strongMatches: byMatch("strong"), partialMatches: byMatch("partial"), missingAreas: byMatch("missing"), matches: assessment.matches, methodology: { formula: "Weighted evidence match: critical × 3, required × 2, preferred × 1; strong = 1, partial = 0.5, missing = 0.", totalWeightedRequirements: totalWeight } };
}
