import type { ReactNode } from "react";

const TONES = {
  date: "bg-amber-soft text-amber border-amber/30",
  amount: "bg-green-soft text-green border-green/30",
  neutral: "bg-paper text-muted border-line",
} as const;

export default function Chip({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
  return (
    <span className={`inline-block rounded-lg border px-2.5 py-0.5 text-sm font-bold ${TONES[tone]}`}>{children}</span>
  );
}
