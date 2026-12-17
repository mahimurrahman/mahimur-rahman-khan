import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Study",
};

const STUDY_TOPICS = [
  { title: "Agent Architectures", date: "December 2026" },
  { title: "Tool Use & Routing", date: "November 2026" },
  { title: "Prompt Systems", date: "November 2026" },
  { title: "Context Windows", date: "October 2026" },
  { title: "Linear Algebra for AI", date: "October 2026" },
  { title: "Evaluation Loops", date: "September 2026" },
];

export default function StudyPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-8 px-6 py-16 bg-[var(--root-background)] text-[var(--ink)]">
      <div className="w-full max-w-xl flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-normal tracking-tight">Study</h1>
          <Link href="/" className="text-sm text-[var(--gray-11)] underline underline-offset-4">
            Back to index
          </Link>
        </div>
        <ul className="flex flex-col divide-y divide-black/10 border-y border-black/10">
          {STUDY_TOPICS.map((topic) => (
            <li
              key={topic.title}
              className="py-3.5 flex items-center justify-between gap-4 text-sm"
            >
              <span>
                {topic.title} · <span className="text-[var(--gray-11)]">{topic.date}</span>
              </span>
              <Link
                href="/notes"
                className="text-[var(--gray-11)] underline underline-offset-4 shrink-0 hover:opacity-60 transition-opacity"
              >
                Read Note
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
