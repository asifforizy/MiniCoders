"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  AlertCircle,
  ArrowLeft,
  Bot,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  Coins,
  Crosshair,
  DoorOpen,
  Flag,
  Gem,
  Heart,
  KeyRound,
  Lightbulb,
  ListChecks,
  Loader2,
  Lock,
  MessageCircle,
  Play,
  Power,
  RotateCcw,
  Shield,
  Sparkles,
  Square,
  Star,
  Terminal,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

import { GameCanvas, type GameCanvasHandle } from "@/components/games/game-canvas";
import { Button } from "@/components/ui/button";
import { playGameLevel } from "@/services/gamesApi";
import type {
  GameActionName,
  GameLevelDetail,
  PlayLevelResult,
  SimulationLogEntry,
} from "@/utils/types";

const MonacoEditor = dynamic(
  () => import("@monaco-editor/react").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[280px] items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading editor...
      </div>
    ),
  }
);

const COMMAND_HINTS: Record<GameActionName, string> = {
  moveForward: "Move one tile up",
  moveBackward: "Move one tile down",
  moveLeft: "Move one tile left",
  moveRight: "Move one tile right",
  moveUp: "Move up (optional step count)",
  moveDown: "Move down (optional step count)",
  collectCoin: "Pick up a coin on or beside you",
  collectCoins: "Pick up every coin on or beside you",
  collectKey: "Pick up a key on or beside you",
  openGate: "Open a nearby gate (needs a key)",
  openChest: "Open a nearby chest (needs open gate)",
  collectCore: "Pick up an energy core on or beside you",
  activateSwitch: "Activate a nearby switch or rune",
  rescueRobot: "Free a trapped robot on or beside you",
  banishGuardian: "Banish a guardian on or beside you",
  talkToNpc: "Talk to a castle friend on or beside you",
  shoot: "Fire the blaster in the direction you face",
  jump: "Leap (double jump in the air)",
  attack: "Swing the sword",
  useAbility: "Cast \"fireball\", \"heal\" or \"dash\"",
  wait: "Let one turn pass",
};

const SENSOR_HINTS: Record<string, string> = {
  isPathClear: "Check: is the tile ahead free?",
  isWallAhead: "Check: is a wall right ahead?",
  isLaserAhead: "Check: is an active laser ahead?",
  isDoorAhead: "Check: is a closed door ahead?",
  isSwitchNearby: "Check: is a switch on or beside you?",
  onPressurePlate: "Check: are you standing on a plate?",
  canRescue: "Check: is a trapped robot nearby?",
  isSentryAhead: "Check: is a sentry ahead?",
  isGuardianNearby: "Check: is a guardian nearby?",
  isNpcNearby: "Check: is a castle friend nearby?",
  isGateNearby: "Check: is a magic gate nearby?",
  isEnemyAhead: "Check: is a robot in front of Nova?",
  enemiesNearby: "Count robots on or beside Nova",
  enemyCount: "Count robots still standing",
  enemyHealthAhead: "Health of the robot in front",
  playerHealth: "Nova's remaining health",
  livesLeft: "Nova's remaining lives",
  coresNearby: "Count the energy cores nearby",
  rescuedNearby: "Count the trapped robots nearby",
  coinsNearby: "Count the treasure nearby",
  hasKey: "Check: do you hold a key?",
};

const statusStyles: Record<
  SimulationLogEntry["status"],
  { label: string; className: string }
> = {
  ok: { label: "Moved", className: "text-sky-600 dark:text-sky-400" },
  blocked: { label: "Blocked", className: "text-red-600 dark:text-red-400" },
  collected: {
    label: "Collected",
    className: "text-amber-600 dark:text-amber-400",
  },
  opened: {
    label: "Opened",
    className: "text-emerald-600 dark:text-emerald-400",
  },
  complete: {
    label: "Complete",
    className: "text-emerald-600 dark:text-emerald-400",
  },
  ignored: {
    label: "Skipped",
    className: "text-muted-foreground",
  },
};

type Props = {
  level: GameLevelDetail;
};

export function LevelPlayer({ level }: Props) {
  const canvasRef = useRef<GameCanvasHandle | null>(null);
  const { resolvedTheme } = useTheme();

  const [code, setCode] = useState(level.starterCode);
  const [result, setResult] = useState<PlayLevelResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHints, setShowHints] = useState(false);

  const busy = submitting || playing;
  const simulation = result?.result ?? null;
  const progress = result?.progress ?? level.progress;
  const gameKind = level.kind ?? level.game.kind;
  const isRobot = gameKind === "robot";
  const isWizard = gameKind === "wizard";
  const isWarrior = gameKind === "warrior";
  const characterName = isRobot
    ? "RX-7"
    : isWizard
      ? "Wiz"
      : isWarrior
        ? "Nova"
        : "Mira";
  const maxHealth = level.map.health ?? 6;
  const enemyTarget = level.objectives.enemies ?? 0;
  const coresTarget = level.objectives.cores ?? 0;
  const switchTarget = level.objectives.switches ?? 0;
  const plateTarget = level.objectives.plates ?? 0;
  const rescueTarget = level.objectives.rescue ?? 0;
  const guardianTarget = level.objectives.guardians ?? 0;
  const npcTarget = level.objectives.npcs ?? 0;

  const availableActions = level.commands.filter(
    (command) => command in COMMAND_HINTS
  );
  const availableSensors = level.commands.filter(
    (command) => !(command in COMMAND_HINTS)
  );

  const objectiveState = useMemo(
    () => ({
      coins: simulation?.coinsCollected ?? 0,
      key: simulation?.hasKey ?? false,
      gate: simulation?.gateOpen ?? false,
      chest: simulation?.chestOpened ?? false,
      exit: simulation?.completed ?? false,
      cores: simulation?.coinsCollected ?? 0,
      switches: simulation?.switchesActivated ?? 0,
      plates: simulation?.platesPressed ?? 0,
      rescue: simulation?.rescued ?? 0,
      guardians: simulation?.guardiansBanished ?? 0,
      npcs: simulation?.npcsTalked ?? 0,
      enemies: simulation?.enemiesDefeated ?? 0,
      health: simulation?.playerHealth ?? maxHealth,
      lives: simulation?.livesLeft ?? level.map.lives ?? 1,
    }),
    [simulation]
  );

  const objectives = (isRobot
    ? [
        {
          key: "cores",
          label: `Collect ${coresTarget} energy core${
            coresTarget === 1 ? "" : "s"
          }`,
          done: objectiveState.cores >= coresTarget,
          hidden: coresTarget === 0,
          detail: `${Math.min(objectiveState.cores, coresTarget)}/${coresTarget}`,
          icon: Zap,
        },
        {
          key: "switches",
          label: "Activate the switch",
          done: objectiveState.switches >= switchTarget,
          hidden: switchTarget === 0,
          icon: Power,
        },
        {
          key: "plates",
          label: "Press the pressure plate",
          done: objectiveState.plates >= plateTarget,
          hidden: plateTarget === 0,
          icon: Square,
        },
        {
          key: "rescue",
          label: `Rescue ${rescueTarget} robot${rescueTarget === 1 ? "" : "s"}`,
          done: objectiveState.rescue >= rescueTarget,
          hidden: rescueTarget === 0,
          detail: `${Math.min(objectiveState.rescue, rescueTarget)}/${rescueTarget}`,
          icon: Bot,
        },
        {
          key: "exit",
          label: "Reach the exit pad",
          done: objectiveState.exit,
          hidden: !level.objectives.exit,
          icon: Flag,
        },
      ]
    : isWarrior
      ? [
          {
            key: "enemies",
            label: `Defeat ${enemyTarget} robot${enemyTarget === 1 ? "" : "s"}`,
            done: objectiveState.enemies >= enemyTarget,
            hidden: enemyTarget === 0,
            detail: `${Math.min(objectiveState.enemies, enemyTarget)}/${enemyTarget}`,
            icon: Crosshair,
          },
          {
            key: "coins",
            label: `Collect ${level.objectives.coins} coin${
              level.objectives.coins === 1 ? "" : "s"
            }`,
            done: objectiveState.coins >= level.objectives.coins,
            hidden: level.objectives.coins === 0,
            detail: `${Math.min(objectiveState.coins, level.objectives.coins)}/${level.objectives.coins}`,
            icon: Coins,
          },
          {
            key: "chest",
            label: "Open the supply chest",
            done: objectiveState.chest,
            hidden: !level.objectives.chest,
            icon: Gem,
          },
          {
            key: "exit",
            label: "Reach the extraction pad",
            done: objectiveState.exit,
            hidden: !level.objectives.exit,
            icon: Flag,
          },
        ]
      : isWizard
      ? [
          {
            key: "coins",
            label: `Collect ${level.objectives.coins} treasure${
              level.objectives.coins === 1 ? "" : "s"
            }`,
            done: objectiveState.coins >= level.objectives.coins,
            hidden: level.objectives.coins === 0,
            detail: `${Math.min(objectiveState.coins, level.objectives.coins)}/${level.objectives.coins}`,
            icon: Coins,
          },
          {
            key: "key",
            label: "Find the magic key",
            done: objectiveState.key,
            hidden: !level.objectives.key,
            icon: KeyRound,
          },
          {
            key: "gate",
            label: "Open the magic gate",
            done: objectiveState.gate,
            hidden: !level.objectives.gate,
            icon: DoorOpen,
          },
          {
            key: "chest",
            label: "Open the treasure chest",
            done: objectiveState.chest,
            hidden: !level.objectives.chest,
            icon: Gem,
          },
          {
            key: "switches",
            label: "Activate the rune switch",
            done: objectiveState.switches >= switchTarget,
            hidden: switchTarget === 0,
            icon: Power,
          },
          {
            key: "guardians",
            label: `Banish ${guardianTarget} guardian${
              guardianTarget === 1 ? "" : "s"
            }`,
            done: objectiveState.guardians >= guardianTarget,
            hidden: guardianTarget === 0,
            detail: `${Math.min(objectiveState.guardians, guardianTarget)}/${guardianTarget}`,
            icon: Shield,
          },
          {
            key: "npcs",
            label: "Talk to the castle friend",
            done: objectiveState.npcs >= npcTarget,
            hidden: npcTarget === 0,
            icon: MessageCircle,
          },
          {
            key: "exit",
            label: "Reach the castle portal",
            done: objectiveState.exit,
            hidden: !level.objectives.exit,
            icon: Flag,
          },
        ]
      : [
        {
          key: "coins",
          label: `Collect ${level.objectives.coins} coin${
            level.objectives.coins === 1 ? "" : "s"
          }`,
          done: objectiveState.coins >= level.objectives.coins,
          hidden: level.objectives.coins === 0,
          detail: `${Math.min(objectiveState.coins, level.objectives.coins)}/${
            level.objectives.coins
          }`,
          icon: Coins,
        },
        {
          key: "key",
          label: "Find the golden key",
          done: objectiveState.key,
          hidden: !level.objectives.key,
          icon: KeyRound,
        },
        {
          key: "gate",
          label: "Open the locked gate",
          done: objectiveState.gate,
          hidden: !level.objectives.gate,
          icon: DoorOpen,
        },
        {
          key: "chest",
          label: "Open the treasure chest",
          done: objectiveState.chest,
          hidden: !level.objectives.chest,
          icon: Gem,
        },
        {
          key: "exit",
          label: "Reach the glowing exit",
          done: objectiveState.exit,
          hidden: !level.objectives.exit,
          icon: Flag,
        },
      ]
  ).filter((objective) => !objective.hidden);

  const run = async () => {
    if (busy) return;

    setSubmitting(true);
    setError(null);
    setResult(null);
    setPlaying(false);
    canvasRef.current?.reset();

    try {
      const data = await playGameLevel(level.game.slug, level.slug, code);
      setResult(data);
      setPlaying(true);
      canvasRef.current?.play(data.actions, data.result);

      if (data.result.completed) {
        toast.success(
          isRobot
            ? "Rescue complete!"
            : isWarrior
              ? "Mission complete!"
              : "Quest complete!",
          {
          description: data.rewards.saved
            ? data.rewards.xp
              ? `You earned ${data.rewards.xp} XP.`
              : `Great work, ${characterName}.`
            : "Sign in to save your XP and unlock progress.",
        });
      } else {
        toast.info(`${characterName} ran the commands.`, {
          description: data.result.caught
            ? "A sentry got in the way. Change the route and try again."
            : "Check the log and adjust your route.",
        });
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to run the commands."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setCode(level.starterCode);
    setResult(null);
    setError(null);
    setPlaying(false);
    canvasRef.current?.reset();
  };

  const canShowNext =
    simulation?.completed === true && Boolean(result?.nextLevel);

  return (
    <main className="min-h-screen bg-background px-3 py-6 text-foreground sm:px-5">
      <div className="mx-auto max-w-[1600px] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href={`/games/${level.game.slug}`}
              className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition hover:bg-accent hover:text-foreground"
              aria-label="Back to game"
            >
              <ArrowLeft className="size-4" />
            </Link>
            <div>
              <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {level.game.title} · Level {level.order} of {level.totalLevels}
              </div>
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                {level.title}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 font-medium">
              <Sparkles className="size-3.5 text-primary" />
              {level.xpReward} XP
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 font-medium">
              <Terminal className="size-3.5 text-primary" />
              {level.commandLimit} commands
            </span>
            {progress?.bestScore ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 font-medium">
                <Trophy className="size-3.5 text-amber-500" />
                Best {progress.bestScore}
              </span>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-[310px_minmax(0,1fr)_440px]">
          <aside className="space-y-3">
            <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Star className="size-4 text-primary" />
                Mission
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {level.mission}
              </p>
              <p className="mt-3 text-sm leading-6 text-foreground/80">
                {level.summary}
              </p>
            </section>

            <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <ListChecks className="size-4 text-primary" />
                Objectives
              </h2>
              <ul className="mt-3 space-y-2.5">
                {objectives.map((objective) => {
                  const Icon = objective.icon;

                  return (
                    <li
                      key={objective.key}
                      className="flex items-center gap-2.5 text-sm"
                    >
                      <span
                        className={
                          objective.done
                            ? "flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"
                            : "flex size-5 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground"
                        }
                      >
                        {objective.done ? (
                          <Check className="size-3" strokeWidth={3} />
                        ) : (
                          <Icon className="size-3" />
                        )}
                      </span>
                      <span
                        className={
                          objective.done
                            ? "text-foreground"
                            : "text-muted-foreground"
                        }
                      >
                        {objective.label}
                      </span>
                      {objective.detail ? (
                        <span className="ml-auto text-xs tabular-nums text-muted-foreground">
                          {objective.detail}
                        </span>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Terminal className="size-4 text-primary" />
                Commands
              </h2>
              <div className="mt-3 space-y-2">
                {availableActions.map((command) => (
                  <div
                    key={command}
                    className="rounded-lg border border-border/70 bg-muted/50 px-2.5 py-1.5"
                  >
                    <code className="text-xs font-semibold text-foreground">
                      {command}()
                    </code>
                    <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">
                      {COMMAND_HINTS[command as GameActionName] ?? "Game command"}
                    </p>
                  </div>
                ))}
              </div>
              {isWizard ? (
                <div className="mt-3 rounded-lg border border-violet-500/25 bg-violet-500/5 p-2.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-300">
                    Spells are functions
                  </div>
                  <pre className="mt-1.5 overflow-x-auto whitespace-pre-wrap text-[11px] leading-4 text-muted-foreground">
{`function spell(name) {
  moveForward();
}
spell(1);`}
                  </pre>
                </div>
              ) : null}
              {isWarrior ? (
                <div className="mt-3 rounded-lg border border-rose-500/25 bg-rose-500/5 p-2.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-rose-600 dark:text-rose-300">
                    Variables &amp; loops
                  </div>
                  <pre className="mt-1.5 overflow-x-auto whitespace-pre-wrap text-[11px] leading-4 text-muted-foreground">
{`let steps = 3;
for (let i = 0; i < steps; i++) {
  moveRight(1);
}
shoot();`}
                  </pre>
                </div>
              ) : null}
              {availableSensors.length > 0 ? (
                <div className="mt-3 rounded-lg border border-primary/25 bg-primary/5 p-2.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                    Checks for if / else
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {availableSensors.map((sensor) => (
                      <div key={sensor} className="text-[11px] leading-4">
                        <code className="font-semibold text-foreground">
                          {sensor}()
                        </code>
                        <span className="ml-1 text-muted-foreground">
                          {SENSOR_HINTS[sensor] ?? "Game check"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </section>

            <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <button
                type="button"
                onClick={() => setShowHints((value) => !value)}
                className="flex w-full items-center justify-between gap-2 text-sm font-semibold"
              >
                <span className="flex items-center gap-2">
                  <Lightbulb className="size-4 text-primary" />
                  Hints
                </span>
                <ChevronRight
                  className={`size-4 text-muted-foreground transition-transform ${
                    showHints ? "rotate-90" : ""
                  }`}
                />
              </button>
              {showHints ? (
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {level.hints.map((hint, index) => (
                    <li key={index} className="flex gap-2">
                      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                        {index + 1}
                      </span>
                      <span className="leading-5">{hint}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          </aside>

          <section className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                {isRobot ? (
                  <>
                    <StatusChip
                      icon={Zap}
                      label="Cores"
                      value={`${objectiveState.cores}/${coresTarget}`}
                      active={objectiveState.cores >= coresTarget}
                    />
                    {switchTarget > 0 ? (
                      <StatusChip
                        icon={Power}
                        label="Switch"
                        value={objectiveState.switches >= switchTarget ? "On" : "Off"}
                        active={objectiveState.switches >= switchTarget}
                      />
                    ) : null}
                    {plateTarget > 0 ? (
                      <StatusChip
                        icon={Square}
                        label="Plate"
                        value={objectiveState.plates >= plateTarget ? "Pressed" : "Open"}
                        active={objectiveState.plates >= plateTarget}
                      />
                    ) : null}
                    {rescueTarget > 0 ? (
                      <StatusChip
                        icon={Bot}
                        label="Rescued"
                        value={`${objectiveState.rescue}/${rescueTarget}`}
                        active={objectiveState.rescue >= rescueTarget}
                      />
                    ) : null}
                  </>
                ) : isWarrior ? (
                  <>
                    <StatusChip
                      icon={Heart}
                      label="Health"
                      value={`${objectiveState.health}/${maxHealth}`}
                      active={objectiveState.health >= maxHealth}
                    />
                    <StatusChip
                      icon={Heart}
                      label="Lives"
                      value={String(objectiveState.lives)}
                      active={objectiveState.lives > 0}
                    />
                    {enemyTarget > 0 ? (
                      <StatusChip
                        icon={Crosshair}
                        label="Robots"
                        value={`${objectiveState.enemies}/${enemyTarget}`}
                        active={objectiveState.enemies >= enemyTarget}
                      />
                    ) : null}
                    <StatusChip
                      icon={Coins}
                      label="Coins"
                      value={`${objectiveState.coins}/${level.objectives.coins}`}
                      active={objectiveState.coins >= level.objectives.coins}
                    />
                  </>
                ) : isWizard ? (
                  <>
                    <StatusChip
                      icon={Coins}
                      label="Treasure"
                      value={`${objectiveState.coins}/${level.objectives.coins}`}
                      active={objectiveState.coins >= level.objectives.coins}
                    />
                    {level.objectives.key ? (
                      <StatusChip
                        icon={KeyRound}
                        label="Key"
                        value={objectiveState.key ? "Found" : "Missing"}
                        active={objectiveState.key}
                      />
                    ) : null}
                    {level.objectives.gate ? (
                      <StatusChip
                        icon={DoorOpen}
                        label="Gate"
                        value={objectiveState.gate ? "Open" : "Locked"}
                        active={objectiveState.gate}
                      />
                    ) : null}
                    {level.objectives.chest ? (
                      <StatusChip
                        icon={Lock}
                        label="Chest"
                        value={objectiveState.chest ? "Open" : "Closed"}
                        active={objectiveState.chest}
                      />
                    ) : null}
                    {guardianTarget > 0 ? (
                      <StatusChip
                        icon={Shield}
                        label="Guardians"
                        value={`${objectiveState.guardians}/${guardianTarget}`}
                        active={objectiveState.guardians >= guardianTarget}
                      />
                    ) : null}
                    {npcTarget > 0 ? (
                      <StatusChip
                        icon={MessageCircle}
                        label="Friend"
                        value={objectiveState.npcs >= npcTarget ? "Talked" : "Shy"}
                        active={objectiveState.npcs >= npcTarget}
                      />
                    ) : null}
                  </>
                ) : (
                  <>
                    <StatusChip
                      icon={Coins}
                      label="Coins"
                      value={`${objectiveState.coins}/${level.objectives.coins}`}
                      active={objectiveState.coins >= level.objectives.coins}
                    />
                    {level.objectives.key ? (
                      <StatusChip
                        icon={KeyRound}
                        label="Key"
                        value={objectiveState.key ? "Found" : "Missing"}
                        active={objectiveState.key}
                      />
                    ) : null}
                    {level.objectives.gate ? (
                      <StatusChip
                        icon={DoorOpen}
                        label="Gate"
                        value={objectiveState.gate ? "Open" : "Locked"}
                        active={objectiveState.gate}
                      />
                    ) : null}
                    {level.objectives.chest ? (
                      <StatusChip
                        icon={Lock}
                        label="Chest"
                        value={objectiveState.chest ? "Open" : "Closed"}
                        active={objectiveState.chest}
                      />
                    ) : null}
                  </>
                )}
              </div>

              <span className="text-xs text-muted-foreground">
                {playing
                  ? `${characterName} is following your code...`
                  : "Ready when you are"}
              </span>
            </div>

            <GameCanvas
              ref={canvasRef}
              grid={level.map.grid}
              patrols={level.map.patrols}
              enemies={level.map.enemies}
              health={level.map.health}
              lives={level.map.lives}
              theme={
                isRobot
                  ? "robot"
                  : isWizard
                    ? "wizard"
                    : isWarrior
                      ? "warrior"
                      : "treasure"
              }
              onPlaybackEnd={() => setPlaying(false)}
            />

            <div className="rounded-xl border border-border/70 bg-muted/30 px-3 py-2.5 text-xs leading-5 text-muted-foreground">
              {isRobot ? (
                <>
                  <span className="font-semibold text-foreground">Factory:</span>{" "}
                  forward is up. Switch off lasers before crossing. Sentries
                  move one tile on every command, so use wait() to time your
                  route.
                </>
              ) : isWizard ? (
                <>
                  <span className="font-semibold text-foreground">Castle:</span>{" "}
                  write a spell once with function name() {'{ ... }'} and cast it
                  with name(). The portal opens only after every objective is
                  complete.
                </>
              ) : isWarrior ? (
                <>
                  <span className="font-semibold text-foreground">Battlefield:</span>{" "}
                  Nova faces the last direction moved. Use moveRight(3) to move
                  three tiles, shoot() to fire, and collectCoins() when you are
                  beside treasure.
                </>
              ) : (
                <>
                  <span className="font-semibold text-foreground">Movement:</span>{" "}
                  forward is up, backward is down. Collecting works on your tile
                  or the four tiles beside you.
                </>
              )}
            </div>

            {!level.isAuthenticated ? (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-800 dark:text-amber-300">
                You are playing as a guest. Sign in to save XP, unlock levels,
                and keep your best scores.
              </div>
            ) : null}
          </section>

          <section className="flex min-w-0 flex-col gap-3">
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Terminal className="size-4 text-primary" />
                  Your code
                </div>
                <span className="text-[11px] text-muted-foreground">
                  JavaScript
                </span>
              </div>

              <MonacoEditor
                height="300px"
                language="javascript"
                theme={resolvedTheme === "dark" ? "vs-dark" : "light"}
                value={code}
                onChange={(value) => setCode(value ?? "")}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: "on",
                  wordWrap: "on",
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  insertSpaces: true,
                  padding: { top: 12, bottom: 12 },
                  renderLineHighlight: "line",
                  smoothScrolling: true,
                }}
              />

              <div className="flex flex-wrap items-center gap-2 border-t border-border p-3">
                <Button
                  type="button"
                  onClick={run}
                  disabled={busy}
                  className="h-9 flex-1 bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  {busy ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Play className="size-4" />
                  )}
                  {playing ? "Playing..." : submitting ? "Running..." : "Run code"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={reset}
                  disabled={submitting}
                  className="h-9"
                >
                  <RotateCcw className="size-4" />
                  Reset
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Terminal className="size-4 text-primary" />
                Run log
              </h2>

              {error ? (
                <div className="mt-3 flex gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <span>{error}</span>
                </div>
              ) : null}

              {simulation ? (
                <div className="mt-3 space-y-3">
                  <div
                    className={`rounded-xl border px-3 py-2.5 text-sm font-medium ${
                      simulation.completed
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {simulation.completed ? (
                        <CheckCircle2 className="size-4 shrink-0" />
                      ) : (
                        <AlertCircle className="size-4 shrink-0" />
                      )}
                      <span>{simulation.message}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-medium">
                      <span className="rounded-full bg-background/70 px-2 py-0.5">
                        {isRobot ? "Cores" : "Coins"} {simulation.coinsCollected}/
                        {simulation.totalCoins}
                      </span>
                      {isRobot && simulation.rescued ? (
                        <span className="rounded-full bg-background/70 px-2 py-0.5">
                          Rescued {simulation.rescued}
                        </span>
                      ) : null}
                      {isWizard && simulation.guardiansBanished ? (
                        <span className="rounded-full bg-background/70 px-2 py-0.5">
                          Guardians {simulation.guardiansBanished}
                        </span>
                      ) : null}
                      {isWarrior ? (
                        <span className="rounded-full bg-background/70 px-2 py-0.5">
                          Health {simulation.playerHealth} · Lives{" "}
                          {simulation.livesLeft}
                        </span>
                      ) : null}
                      <span className="rounded-full bg-background/70 px-2 py-0.5">
                        Steps {simulation.steps}
                      </span>
                      <span className="rounded-full bg-background/70 px-2 py-0.5">
                        Score {simulation.score}
                      </span>
                      {result?.rewards.xp ? (
                        <span className="rounded-full bg-background/70 px-2 py-0.5">
                          +{result.rewards.xp} XP
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {canShowNext && result?.nextLevel ? (
                    <Link
                      href={`/games/${level.game.slug}/play/${result.nextLevel.slug}`}
                      className="flex items-center justify-between rounded-xl border border-primary/30 bg-primary/10 px-3 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/15"
                    >
                      <span className="flex items-center gap-2">
                        <Sparkles className="size-4" />
                        Next level: {result.nextLevel.title}
                      </span>
                      <ChevronRight className="size-4" />
                    </Link>
                  ) : null}

                  <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                    {simulation.log.map((entry, index) => {
                      const style = statusStyles[entry.status];

                      return (
                        <div
                          key={index}
                          className="flex items-start gap-2 rounded-lg border border-border/60 bg-muted/30 px-2.5 py-1.5 text-xs"
                        >
                          <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-background">
                            {entry.status === "blocked" ||
                            entry.status === "ignored" ? (
                              <X className="size-2.5 text-red-500" />
                            ) : (
                              <Check className="size-2.5 text-emerald-600 dark:text-emerald-400" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <code className="font-semibold text-foreground">
                                {entry.action}()
                              </code>
                              <span className={`text-[10px] ${style.className}`}>
                                {style.label}
                              </span>
                            </div>
                            <p className="mt-0.5 leading-4 text-muted-foreground">
                              {entry.message}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {result ? (
                    <p className="text-[11px] text-muted-foreground">
                      {result.persisted
                        ? "Your best score and XP have been saved."
                        : "Sign in to keep your XP and unlock the next levels."}
                    </p>
                  ) : null}
                </div>
              ) : (
                <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <Circle className="size-2 fill-current text-primary" />
                    Write one command per line.
                  </p>
                  <p className="flex items-center gap-2">
                    <Circle className="size-2 fill-current text-primary" />
                    Commands run from top to bottom.
                  </p>
                  <p className="flex items-center gap-2">
                    <Circle className="size-2 fill-current text-primary" />
                    Run your code to see Mira move.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function StatusChip({
  icon: Icon,
  label,
  value,
  active,
}: {
  icon: typeof Coins;
  label: string;
  value: string;
  active: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${
        active
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          : "border-border bg-muted/40 text-muted-foreground"
      }`}
    >
      <Icon className="size-3.5" />
      <span className="hidden sm:inline">{label}</span>
      <span className="font-semibold">{value}</span>
    </span>
  );
}
