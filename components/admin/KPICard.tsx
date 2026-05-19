type Tone = "good" | "warn" | "bad" | "neutral";

const toneRing: Record<Tone, string> = {
  good: "border-emerald-300 dark:border-emerald-800",
  warn: "border-amber-300 dark:border-amber-800",
  bad: "border-red-300 dark:border-red-800",
  neutral: "border-zinc-200 dark:border-zinc-800",
};

const toneText: Record<Tone, string> = {
  good: "text-emerald-700 dark:text-emerald-400",
  warn: "text-amber-700 dark:text-amber-400",
  bad: "text-red-700 dark:text-red-400",
  neutral: "text-zinc-900 dark:text-white",
};

export function KPICard({
  label,
  value,
  sub,
  tone = "neutral",
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: Tone;
}) {
  return (
    <div className={`rounded-xl border bg-white p-4 dark:bg-zinc-900 ${toneRing[tone]}`}>
      <div className="text-xs font-medium uppercase tracking-wider text-zinc-500">
        {label}
      </div>
      <div className={`mt-2 text-xl font-bold tabular-nums ${toneText[tone]}`}>{value}</div>
      {sub && <div className="mt-1 text-xs text-zinc-500">{sub}</div>}
    </div>
  );
}
