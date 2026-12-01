"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronRight,
  Coins,
  Crosshair,
  Flag,
  Heart,
  Lightbulb,
  ListChecks,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  Swords,
  Terminal,
  Timer,
  Trophy,
} from "lucide-react";
import { toast } from "sonner";

import {
  PlatformerCanvas,
  type PlatformerCanvasHandle,
} from "@/components/games/platformer/platformer-canvas";
import { runPlatformerProgram } from "@/components/games/platformer/platformer-interpreter";
import { Button } from "@/components/ui/button";
import { compileGameLevel, playGameLevel } from "@/services/gamesApi";
import type {
  GameLevelDetail,
  PlatformerHudState,
  PlatformerTranscript,
  PlayLevelResult,
} from "@/utils/types";

const MonacoEditor = dynamic(
  () => import("@monaco-editor/react").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[320px] items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading editor...
      </div>
    ),
  }
);

const COMMAND_HELP: Record<string, string> = {
  moveLeft: "Walk left for one tile (or moveLeft(3))",
  moveRight: "Walk right for one tile (or moveRight(3))",
  jump: "Jump; in mid-air this becomes a double jump",
  attack: "Swing the sword at a nearby enemy",
  useAbility: 'Cast "fireball", "heal" or "dash"',
  isGrounded: "True while standing on solid ground",
  enemiesNearby: "How many enemies are close",
  coinsNearby: "How many coins are close",
  playerHealth: "Current hearts",
};

const formatTime = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

export function PlatformerPlayer({ level }: { level: GameLevelDetail }) {
  const { resolvedTheme } = useTheme();
  const canvasRef = useRef<PlatformerCanvasHandle | null>(null);
  const cancelRef = useRef(false);
  const submittingRef = useRef(false);
  const codeRef = useRef(level.starterCode);

  const [code, setCode] = useState(level.starterCode);
  const [hud, setHud] = useState<PlatformerHudState | null>(null);
  const [message, setMessage] = useState(
    "Use the keyboard to play. Open the code panel when you want a spell."
  );
  const [error, setError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<PlayLevelResult | null>(null);
  const [pendingTranscript, setPendingTranscript] =
    useState<PlatformerTranscript | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [log, setLog] = useState<string[]>([]);

  codeRef.current = code;

  const progress = result?.progress ?? level.progress;
  const objectives = useMemo(() => {
    const coinTarget = level.objectives.coins;
    const enemyTarget = level.objectives.enemies ?? 0;
    return [
      {
        key: "coins",
        label: "Gather treasure coins",
        detail: `${hud?.coins ?? progress?.coinsCollected ?? 0}/${coinTarget}`,
        done: (hud?.coins ?? 0) >= coinTarget,
        icon: Coins,
      },
      {
        key: "enemies",
        label: "Defeat the monsters and mini-boss",
        detail: `${hud?.kills ?? 0}/${enemyTarget}`,
        done: (hud?.kills ?? 0) >= enemyTarget,
        icon: Crosshair,
      },
      {
        key: "checkpoint",
        label: "Light the ancient checkpoint",
        detail: hud?.checkpoint ? "Lit" : "Waiting",
        done: Boolean(hud?.checkpoint),
        icon: Flag,
      },
      {
        key: "exit",
        label: "Reach the castle gate",
        detail: hud?.completed ? "Open" : "Locked",
        done: Boolean(hud?.completed),
        icon: Star,
      },
    ];
  }, [hud, level.objectives, progress?.coinsCollected]);

  const submitTranscript = async (transcript: PlatformerTranscript) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setPendingTranscript(transcript);
    setError(null);
    cancelRef.current = true;
    setIsRunning(false);

    try {
      const response = await playGameLevel(
        level.game.slug,
        level.id,
        codeRef.current.trim() || "// completed in real time\n",
        transcript
      );
      setResult(response);
      setPendingTranscript(null);
      toast.success(
        response.result.completed
          ? `Level complete! +${response.rewards.xp} XP`
          : "Run saved."
      );
      if (response.nextLevelUnlocked) {
        toast.success("The next level is unlocked.");
      }
    } catch (submitError) {
      const text =
        submitError instanceof Error
          ? submitError.message
          : "The run could not be saved.";
      setError(text);
      toast.error(text);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const runCode = async () => {
    if (isRunning) {
      cancelRef.current = true;
      setMessage("Stopping the spell...");
      return;
    }

    setError(null);
    setLog([]);
    setMessage("Checking your spell...");

    try {
      const compiled = await compileGameLevel(
        level.game.slug,
        level.id,
        code
      );

      if (result?.result.completed) {
        setError("This level is already complete. Reset to play again.");
        return;
      }

      cancelRef.current = false;
      setIsRunning(true);
      setIsPaused(false);
      canvasRef.current?.setPaused(false);
      setMessage("The spell is live. Keep moving!");

      await runPlatformerProgram(compiled.program, {
        action: (name, value) => {
          canvasRef.current?.runAction(name, value);
        },
        hud: () => canvasRef.current?.getHud() ?? null,
        cancelled: () => cancelRef.current,
        log: (entry) =>
          setLog((current) => [...current.slice(-39), entry]),
        sleep: (ms) =>
          new Promise<void>((resolve) => window.setTimeout(resolve, ms)),
      });

      setMessage("Spell finished. The hero is still yours to control.");
    } catch (runError) {
      const text =
        runError instanceof Error ? runError.message : "The spell failed.";
      setError(text);
      setMessage("The spell stopped. You can still play with the keyboard.");
    } finally {
      setIsRunning(false);
    }
  };

  const resetLevel = () => {
    cancelRef.current = true;
    setIsRunning(false);
    setIsPaused(false);
    setResult(null);
    setPendingTranscript(null);
    setError(null);
    setHud(null);
    setLog([]);
    setMessage("A fresh adventure starts now.");
    submittingRef.current = false;
    canvasRef.current?.reset();
  };

  const togglePause = () => {
    const next = !isPaused;
    setIsPaused(next);
    canvasRef.current?.setPaused(next);
  };

  const completed = hud?.completed || result?.result.completed;
  const bossVisible =
    Boolean(hud?.bossMaxHealth && hud.bossHealth > 0 && hud.bossHealth < hud.bossMaxHealth);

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
              <Swords className="size-3.5 text-primary" />
              Real-time platformer
            </span>
            {progress?.bestScore ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 font-medium">
                <Trophy className="size-3.5 text-amber-500" />
                Best {progress.bestScore}
              </span>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-[300px_minmax(0,1fr)_430px]">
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
                      <span className="ml-auto text-xs tabular-nums text-muted-foreground">
                        {objective.detail}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Shield className="size-4 text-primary" />
                Controls
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-muted-foreground">
                <div className="rounded-lg border border-border/70 bg-muted/40 px-2 py-1.5">
                  <b className="text-foreground">← → / A D</b>
                  <br />
                  Run
                </div>
                <div className="rounded-lg border border-border/70 bg-muted/40 px-2 py-1.5">
                  <b className="text-foreground">Space</b>
                  <br />
                  Jump / double jump
                </div>
                <div className="rounded-lg border border-border/70 bg-muted/40 px-2 py-1.5">
                  <b className="text-foreground">J</b>
                  <br />
                  Sword
                </div>
                <div className="rounded-lg border border-border/70 bg-muted/40 px-2 py-1.5">
                  <b className="text-foreground">K</b>
                  <br />
                  Fireball
                </div>
              </div>
              <p className="mt-2 text-[11px] leading-4 text-muted-foreground">
                Leap into a wall to wall-jump. The checkpoint keeps your progress
                when the hero falls.
              </p>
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

          <section className="flex min-w-0 flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-rose-700 dark:text-rose-300">
                <Heart className="size-3.5" />
                {hud?.health ?? level.map.health ?? 8}/
                {hud?.maxHealth ?? level.map.health ?? 8}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1">
                <Heart className="size-3.5 text-muted-foreground" />
                Lives {hud?.lives ?? level.map.lives ?? 3}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1">
                <Coins className="size-3.5 text-amber-500" />
                {hud?.coins ?? 0}/{hud?.totalCoins ?? level.objectives.coins}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1">
                <Crosshair className="size-3.5 text-primary" />
                {hud?.kills ?? 0}/{hud?.totalEnemies ?? 0}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1">
                <Timer className="size-3.5 text-muted-foreground" />
                {formatTime(hud?.elapsedMs ?? 0)} /{" "}
                {formatTime(level.map.timeLimitMs ?? 240000)}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${
                  hud?.checkpoint
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "border-border bg-muted/40 text-muted-foreground"
                }`}
              >
                <Flag className="size-3.5" />
                {hud?.checkpoint ? "Checkpoint lit" : "Checkpoint"}
              </span>
            </div>

            <div className="relative">
              <PlatformerCanvas
                ref={canvasRef}
                level={level}
                className="h-[min(64vh,620px)] min-h-[420px] w-full border border-border shadow-lg"
                onState={setHud}
                onMessage={(nextMessage) => {
                  setMessage(nextMessage);
                  if (nextMessage.includes("Checkpoint")) {
                    toast.success(nextMessage);
                  }
                }}
                onComplete={(transcript) => {
                  setIsPaused(true);
                  void submitTranscript(transcript);
                }}
              />

              {bossVisible ? (
                <div className="pointer-events-none absolute left-1/2 top-3 w-56 -translate-x-1/2 rounded-lg border border-rose-400/30 bg-black/55 px-3 py-2 backdrop-blur">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-rose-200">
                    <span>Shadow Warden</span>
                    <span>
                      {hud?.bossHealth}/{hud?.bossMaxHealth}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-rose-950">
                    <div
                      className="h-full rounded-full bg-rose-400 transition-all"
                      style={{
                        width: `${
                          ((hud?.bossHealth ?? 0) / (hud?.bossMaxHealth || 1)) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ) : null}

              {completed ? (
                <div className="absolute inset-0 flex items-center justify-center bg-background/55 backdrop-blur-[2px]">
                  <div className="mx-4 max-w-sm rounded-2xl border border-border bg-card p-5 text-center shadow-xl">
                    <Trophy className="mx-auto size-8 text-amber-500" />
                    <h2 className="mt-2 text-lg font-bold">
                      The Lost Kingdom is safe!
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {submitting
                        ? "The server is checking your run..."
                        : result
                          ? `Run saved. +${result.rewards.xp} XP and ${
                              result.rewards.coins ?? 0
                            } coins.`
                          : "Your run is ready to save."}
                    </p>
                    {error ? (
                      <p className="mt-2 text-xs text-destructive">{error}</p>
                    ) : null}
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      {result?.nextLevel ? (
                        <Link
                          href={`/games/${level.game.slug}/play/${result.nextLevel.slug}`}
                          className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
                        >
                          Next level
                        </Link>
                      ) : null}
                      {!result && pendingTranscript ? (
                        <Button
                          size="sm"
                          onClick={() => void submitTranscript(pendingTranscript)}
                          disabled={submitting}
                        >
                          {submitting ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : null}
                          Retry save
                        </Button>
                      ) : null}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={resetLevel}
                        disabled={submitting}
                      >
                        <RotateCcw className="size-4" />
                        Play again
                      </Button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
              <span>{message}</span>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={togglePause}
                  disabled={completed || submitting}
                >
                  {isPaused ? (
                    <Play className="size-4" />
                  ) : (
                    <Pause className="size-4" />
                  )}
                  {isPaused ? "Resume" : "Pause"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={resetLevel}
                  disabled={submitting}
                >
                  <RotateCcw className="size-4" />
                  Reset
                </Button>
              </div>
            </div>
          </section>

          <aside className="flex min-w-0 flex-col gap-3">
            <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
                <div>
                  <h2 className="flex items-center gap-2 text-sm font-semibold">
                    <Terminal className="size-4 text-primary" />
                    Spellbook
                  </h2>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Code runs live beside the platformer.
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={runCode}
                  disabled={completed || submitting}
                >
                  {isRunning ? (
                    <>
                      <Pause className="size-4" />
                      Stop
                    </>
                  ) : (
                    <>
                      <Play className="size-4" />
                      Run code
                    </>
                  )}
                </Button>
              </div>

              <MonacoEditor
                height="340px"
                language="javascript"
                theme={resolvedTheme === "dark" ? "vs-dark" : "light"}
                value={code}
                onChange={(value) => setCode(value ?? "")}
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  lineNumbers: "on",
                  wordWrap: "on",
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  readOnly: isRunning,
                  padding: { top: 10 },
                }}
              />

              <div className="border-t border-border p-3">
                {error ? (
                  <div className="mb-2 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                ) : null}
                <div className="max-h-28 space-y-1 overflow-y-auto rounded-lg bg-muted/40 p-2 font-mono text-[11px] text-muted-foreground">
                  {log.length === 0 ? (
                    <div>Run a spell to see it act in the world.</div>
                  ) : (
                    log.map((entry, index) => (
                      <div key={index} className="flex gap-2">
                        <span className="text-primary">›</span>
                        <span>{entry}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <h2 className="text-sm font-semibold">Live commands</h2>
              <div className="mt-3 space-y-2">
                {level.commands.map((command) => (
                  <div
                    key={command}
                    className="rounded-lg border border-border/70 bg-muted/50 px-2.5 py-1.5"
                  >
                    <code className="text-xs font-semibold text-foreground">
                      {command === "useAbility"
                        ? 'useAbility("fireball")'
                        : `${command}()`}
                    </code>
                    <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">
                      {COMMAND_HELP[command] ?? "Game command"}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-3 rounded-lg border border-primary/25 bg-primary/5 p-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                  Live checks
                </div>
                <pre className="mt-1.5 overflow-x-auto whitespace-pre-wrap text-[11px] leading-4 text-muted-foreground">
{`let danger = enemiesNearby();
if (danger > 0) {
  attack();
  useAbility("fireball");
}`}
                </pre>
              </div>
            </section>

            {result ? (
              <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 shadow-sm">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                  <Trophy className="size-4" />
                  Run saved
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg border border-border/70 bg-card px-2 py-1.5">
                    <div className="text-muted-foreground">XP</div>
                    <div className="font-semibold">+{result.rewards.xp}</div>
                  </div>
                  <div className="rounded-lg border border-border/70 bg-card px-2 py-1.5">
                    <div className="text-muted-foreground">Coins</div>
                    <div className="font-semibold">+{result.rewards.coins ?? 0}</div>
                  </div>
                  <div className="rounded-lg border border-border/70 bg-card px-2 py-1.5">
                    <div className="text-muted-foreground">Score</div>
                    <div className="font-semibold">{result.result.score}</div>
                  </div>
                  <div className="rounded-lg border border-border/70 bg-card px-2 py-1.5">
                    <div className="text-muted-foreground">First clear</div>
                    <div className="font-semibold">
                      {!result.rewards.saved
                        ? "Guest run"
                        : result.rewards.firstClear
                          ? "Yes"
                          : "Already cleared"}
                    </div>
                  </div>
                </div>
                {!result.rewards.saved ? (
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    Sign in to keep XP and coins on your account.
                  </p>
                ) : null}
              </section>
            ) : null}
          </aside>
        </div>
      </div>
    </main>
  );
}
