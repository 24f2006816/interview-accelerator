import Link from "next/link";
const tabs = [["Role analysis", "role-analysis"], ["Candidate analysis", "candidate-analysis"], ["Job fit", "job-fit"]] as const;
export function AnalysisNav({ id }: { id: string }) { return <nav className="mb-7 flex flex-wrap gap-2">{tabs.map(([label, slug]) => <Link key={slug} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-muted hover:text-brand-700" href={`/job-profiles/${id}/${slug}`}>{label}</Link>)}</nav>; }
