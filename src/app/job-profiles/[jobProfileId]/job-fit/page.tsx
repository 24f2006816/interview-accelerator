import { AnalysisView } from "@/components/analysis/analysis-view";
export default async function JobFitPage({ params }: { params: Promise<{ jobProfileId: string }> }) { const { jobProfileId } = await params; return <AnalysisView id={jobProfileId} section="fit"/>; }
