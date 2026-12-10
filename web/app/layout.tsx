import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DriftLens — Jira sprint drift, stale work & focus guard",
  description: "DriftLens is a Forge app that exposes Jira sprint analysis as MCP tools for any agent. Codegeist 2026.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
