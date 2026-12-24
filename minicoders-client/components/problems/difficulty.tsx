import type { Difficulty } from "@/utils/types";

type DifficultyMeta = {
  label: string;
  short: string;
  badge: string;
  dot: string;
  bar: string;
};

export const DIFFICULTY_ORDER: Difficulty[] = [
  "EASY",
  "MEDIUM",
  "HARD",
  "EXPERT",
];

export const DIFFICULTY_META: Record<Difficulty, DifficultyMeta> = {
  EASY: {
    label: "Easy",
    short: "E",
    badge: "border-success/30 bg-success-muted text-success",
    dot: "bg-success",
    bar: "bg-success",
  },
  MEDIUM: {
    label: "Medium",
    short: "M",
    badge: "border-warning/30 bg-warning-muted text-warning",
    dot: "bg-warning",
    bar: "bg-warning",
  },
  HARD: {
    label: "Hard",
    short: "H",
    badge: "border-destructive/30 bg-destructive/10 text-destructive",
    dot: "bg-destructive",
    bar: "bg-destructive",
  },
  EXPERT: {
    label: "Expert",
    short: "X",
    badge: "border-brand-purple/30 bg-brand-lavender/50 text-brand-purple-text",
    dot: "bg-brand-purple",
    bar: "bg-brand-purple",
  },
};

export function DifficultyBadge({
  difficulty,
  className = "",
}: {
  difficulty: Difficulty;
  className?: string;
}) {
  const meta = DIFFICULTY_META[difficulty];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${meta.badge} ${className}`}
    >
      <span className={`size-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}
