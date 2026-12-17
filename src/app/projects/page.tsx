import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Focus",
};

const FOCUS_TRACKS = [
  { name: "Stanford CS329Z: Engineering AI Agents", year: "2026" },
  { name: "AI Engineering from Scratch", year: "2026" },
  { name: "Autonomous Multi-Agent Workflows", year: "2026" },
  { name: "Prompt & Context Engineering", year: "2026" },
  { name: "Voice AI & Computer-Use Systems", year: "2026" },
  { name: "B.Sc. (Honours) in Mathematics", year: "2025–Now" },
];

export default function FocusPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-8 px-6 py-16 bg-[var(--root-background)] text-[var(--ink)]">
      <div className="w-full max-w-xl flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-normal tracking-tight">Focus</h1>
          <Link href="/" className="text-sm text-[var(--gray-11)] underline underline-offset-4">
            Back to index
          </Link>
        </div>
        <ul className="flex flex-col divide-y divide-black/10 border-y border-black/10">
          {FOCUS_TRACKS.map((track) => (
            <li key={track.name}>
              <Link
                href="/notes"
                className="flex items-center justify-between gap-4 py-3.5 text-sm hover:opacity-60 transition-opacity"
              >
                <span>{track.name}</span>
                <span className="text-[var(--gray-11)] shrink-0">{track.year}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
