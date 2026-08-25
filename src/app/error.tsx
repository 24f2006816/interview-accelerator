"use client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) { return <Card className="mx-auto max-w-xl text-center"><h1 className="text-xl font-semibold">Something interrupted this page.</h1><p className="mt-2 text-sm text-muted">Your work has not been changed. Please try again.</p><Button className="mt-5" onClick={reset}>Try again</Button></Card>; }
