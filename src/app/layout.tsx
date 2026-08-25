import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";
export const metadata: Metadata = { title: "Interview Accelerator", description: "Personalised interview preparation grounded in your role and resume." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><SiteHeader /><main className="mx-auto max-w-6xl px-5 py-10">{children}</main></body></html>; }
