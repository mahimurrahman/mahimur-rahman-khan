import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Field Notes",
};

const FIELD_NOTES = [
  {
    id: 1,
    heading: "Mahim's Field Notes #1",
    subtitle: "Agent Loops & Tool-Calling Fundamentals",
  },
  {
    id: 2,
    heading: "Mahim's Field Notes #2",
    subtitle: "Context Engineering vs. Prompt Engineering",
  },
  {
    id: 3,
    heading: "Mahim's Field Notes #3",
    subtitle: "Designing Multi-Agent Pipelines",
  },
  {
    id: 4,
    heading: "Mahim's Field Notes #4",
    subtitle: "Low-Latency Voice & Computer-Use Systems",
  },
  {
    id: 5,
    heading: "Mahim's Field Notes #5",
    subtitle: "Applying Mathematics to AI Systems",
  },
];

export default function NotesPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-8 px-6 py-16 bg-[var(--root-background)] text-[var(--ink)]">
      <div className="w-full max-w-xl flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-normal tracking-tight">Mahim’s Field Notes</h1>
          <Link href="/" className="text-sm text-[var(--gray-11)] underline underline-offset-4">
            Back to index
          </Link>
        </div>
        <ul className="flex flex-col divide-y divide-black/10 border-y border-black/10">
          {FIELD_NOTES.map((note) => (
            <li key={note.id} className="py-4 flex flex-col gap-1">
              <span className="text-xs text-[var(--gray-11)]">{note.heading}</span>
              <span className="text-base">{note.subtitle}</span>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
