import type { GameKind } from "@/utils/types";

export type WorldMeta = {
  label: string;
  focus: string;
  concepts: string[];
  badgeClass: string;
  accentTextClass: string;
};

/**
 * Learning focus for each game kind, taken from the real game descriptions
 * and command sets used by the adventure engine.
 */
export const WORLD_META: Record<GameKind, WorldMeta> = {
  treasure: {
    label: "Jungle adventure",
    focus: "Sequencing & exploration",
    concepts: [
      "Step-by-step sequencing",
      "Collecting items, keys and treasure",
      "Opening gates and planning a route",
    ],
    badgeClass: "border-success/30 bg-success-muted text-success",
    accentTextClass: "text-success",
  },
  robot: {
    label: "Neon factory",
    focus: "Logic puzzles",
    concepts: [
      "Booleans, comparisons and conditions",
      "if / else decisions with sensors",
      "AND, OR and NOT logic",
    ],
    badgeClass: "border-info/30 bg-info-muted text-info",
    accentTextClass: "text-info",
  },
  wizard: {
    label: "Enchanted castle",
    focus: "Functions & spells",
    concepts: [
      "Defining reusable functions",
      "Passing parameters into a spell",
      "Returning true or false answers",
    ],
    badgeClass: "border-brand-purple/30 bg-brand-lavender/50 text-brand-purple-text",
    accentTextClass: "text-brand-purple-text",
  },
  warrior: {
    label: "Robot battlefield",
    focus: "Shooter RPG",
    concepts: [
      "Variables, functions and loops",
      "if / else conditions in combat",
      "Sequencing movement and attacks",
    ],
    badgeClass: "border-destructive/30 bg-destructive/10 text-destructive",
    accentTextClass: "text-destructive",
  },
  platformer: {
    label: "Lost Kingdom",
    focus: "Action platformer",
    concepts: [
      "Real-time JavaScript commands",
      "Movement, jumps and sword attacks",
      "Loops and conditions under pressure",
    ],
    badgeClass: "border-warning/30 bg-warning-muted text-warning",
    accentTextClass: "text-warning",
  },
};

export const WORLD_ORDER: GameKind[] = [
  "treasure",
  "robot",
  "wizard",
  "warrior",
  "platformer",
];
