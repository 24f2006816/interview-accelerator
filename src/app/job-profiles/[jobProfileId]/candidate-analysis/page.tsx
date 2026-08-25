import { AnalysisView } from "@/components/analysis/analysis-view";
export default async function CandidateAnalysisPage({ params }: { params: Promise<{ jobProfileId: string }> }) { const { jobProfileId } = await params; return <AnalysisView id={jobProfileId} section="candidate"/>; }
