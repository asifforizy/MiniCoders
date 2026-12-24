import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Circle,
  Filter,
  Search,
  Sparkles,
  Target,
  Trophy,
  X,
} from "lucide-react";

import {
  DIFFICULTY_META,
  DIFFICULTY_ORDER,
  DifficultyBadge,
} from "@/components/problems/difficulty";
import { getProblems } from "@/services/problemsApi";
import { getMyProgress } from "@/services/submissionsApi";
import type {
  Difficulty,
  ProblemsData,
  ProblemsSearchParams,
  UserProgress,
} from "@/utils/types";

export default function ProblemsPage({
  searchParams,
}: {
  searchParams: Promise<ProblemsSearchParams>;
}) {
  return (
    <Suspense fallback={<ProblemsSkeleton />}>
      <ProblemsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ProblemsContent({
  searchParams,
}: {
  searchParams: Promise<ProblemsSearchParams>;
}) {
  const params = await searchParams;

  let data: ProblemsData | null = null;
  let progress: UserProgress | null = null;
  let errorMessage: string | null = null;

  try {
    [data, progress] = await Promise.all([
      getProblems(params),
      getMyProgress().catch(() => null),
    ]);
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Failed to load problems";
  }

  if (errorMessage || !data) {
    return (
      <ProblemsShell>
        <div className="rounded-[1.75rem] border-2 border-border bg-card px-6 py-20 text-center">
          <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertCircle className="size-7" />
          </span>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground">
            Unable to load challenges
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {errorMessage ?? "Something went wrong. Please try again."}
          </p>
          <Link
            href="/problems"
            className="mt-5 inline-flex items-center gap-2 rounded-xl border-2 border-border px-4 py-2 text-sm font-bold text-foreground transition hover:bg-muted"
          >
            Try again
          </Link>
        </div>
      </ProblemsShell>
    );
  }

  const { meta, problems, topics } = data;
  const hasFilters = Boolean(
    params.search || params.difficulty || params.topic,
  );

  const buildQuery = (overrides: Record<string, string | undefined>) => {
    const merged: Record<string, string | undefined> = {
      search: params.search,
      difficulty: params.difficulty,
      topic: params.topic,
      sortBy: params.sortBy,
      sortOrder: params.sortOrder,
      limit: params.limit,
      page: params.page,
      ...overrides,
    };

    const qs = new URLSearchParams();

    Object.entries(merged).forEach(([key, value]) => {
      if (value && !(key === "page" && value === "1")) {
        qs.set(key, value);
      }
    });

    const query = qs.toString();
    return query ? `/problems?${query}` : "/problems";
  };

  const filterHref = (overrides: Record<string, string | undefined>) =>
    buildQuery({ ...overrides, page: "1" });

  const buildPageHref = (page: number) => buildQuery({ page: String(page) });

  const completion = Math.round(progress?.totals.completion ?? 0);

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Arena hero */}
      <section className="relative overflow-hidden bg-banner-cool text-banner-foreground">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, var(--banner-foreground) 1px, transparent 0)",
            backgroundSize: "26px 26px",
          }}
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-lg border border-banner-foreground/20 bg-banner-foreground/5 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-banner-accent">
              <Sparkles className="size-3.5" />
              Problem arena
            </span>

            <h1 className="mt-5 font-heading text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-6xl">
              Pick a challenge.
              <br />
              <span className="text-banner-accent">Write the code.</span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-7 text-banner-foreground/80 sm:text-base">
              Real coding challenges with real tests. Choose by difficulty or
              topic, write your solution, run it against the examples and
              submit it to the judge.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#challenges"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-brand-yellow bg-brand-yellow px-5 py-2.5 text-sm font-bold text-on-accent transition hover:opacity-90"
              >
                <Target className="size-4" />
                Browse challenges
              </a>
              <Link
                href="/learn"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-banner-foreground/20 px-5 py-2.5 text-sm font-bold text-banner-foreground transition hover:border-banner-foreground/40"
              >
                Learn the basics
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          {/* Real progress / arena summary */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -inset-3 hidden rotate-[1.5deg] rounded-[2rem] border-2 border-banner-foreground/15 bg-banner-foreground/5 sm:block"
            />
            <div className="relative rounded-2xl border-2 border-banner-foreground/20 bg-banner p-5 shadow-[8px_8px_0_0_var(--brand-yellow)] sm:p-6">
              {progress ? (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-sm font-bold text-banner-foreground">
                      <Trophy className="size-4 text-banner-accent" />
                      Your arena record
                    </span>
                    <span className="rounded-full border border-banner-foreground/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-banner-accent">
                      {completion}% complete
                    </span>
                  </div>

                  <div className="mt-5 flex items-end gap-6">
                    <div>
                      <p className="font-heading text-5xl font-extrabold leading-none tracking-tight text-banner-foreground">
                        {progress.totals.solved}
                      </p>
                      <p className="mt-1.5 text-xs font-semibold text-banner-foreground/65">
                        challenges solved
                      </p>
                    </div>
                    <div className="border-l border-banner-foreground/15 pl-6">
                      <p className="font-heading text-3xl font-extrabold leading-none tracking-tight text-banner-foreground">
                        {progress.totals.attempts}
                      </p>
                      <p className="mt-1.5 text-xs font-semibold text-banner-foreground/65">
                        total attempts
                      </p>
                    </div>
                  </div>

                  <div className="mt-5">
                    <div className="h-2.5 overflow-hidden rounded-full bg-banner-foreground/10">
                      <div
                        className="h-full rounded-full bg-banner-accent transition-all"
                        style={{ width: `${completion}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-banner-foreground/65">
                      {progress.totals.solved} of{" "}
                      {progress.totals.totalPublished} published challenges
                      solved
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <span className="flex items-center gap-2 text-sm font-bold text-banner-foreground">
                    <Trophy className="size-4 text-banner-accent" />
                    Ready to start?
                  </span>
                  <p className="mt-4 font-heading text-5xl font-extrabold leading-none tracking-tight text-banner-foreground">
                    {meta.total}
                    <span className="ml-2 align-middle font-sans text-sm font-semibold text-banner-foreground/65">
                      {meta.total === 1 ? "challenge" : "challenges"}
                    </span>
                  </p>
                  <p className="mt-3 text-sm leading-6 text-banner-foreground/75">
                    Sign in to save your solved challenges, track attempts and
                    appear on the leaderboard.
                  </p>
                  <Link
                    href="/login?next=%2Fproblems"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl border-2 border-banner-foreground/20 px-4 py-2 text-sm font-bold text-banner-foreground transition hover:border-brand-yellow hover:text-banner-accent"
                  >
                    Log in to track progress
                    <ArrowRight className="size-4" />
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <ProblemsShell>
        {/* Challenge board */}
        <section
          id="challenges"
          className="scroll-mt-24"
          aria-labelledby="challenges-heading"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple-text">
                01 — Challenge board
              </p>
              <h2
                id="challenges-heading"
                className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
              >
                Find your next problem
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-border bg-card px-4 py-1.5 text-sm font-bold text-foreground">
              <Filter className="size-3.5 text-brand-purple-text" />
              {meta.total} {meta.total === 1 ? "challenge" : "challenges"}
            </span>
          </div>

          {/* Search + sort */}
          <form
            method="GET"
            className="mt-7 rounded-[1.5rem] border-2 border-border bg-card p-4 sm:p-5"
          >
            {params.difficulty ? (
              <input type="hidden" name="difficulty" value={params.difficulty} />
            ) : null}
            {params.topic ? (
              <input type="hidden" name="topic" value={params.topic} />
            ) : null}

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative min-w-0 flex-1">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  type="text"
                  name="search"
                  defaultValue={params.search ?? ""}
                  placeholder="Search challenges by title..."
                  aria-label="Search challenges"
                  className="h-11 w-full rounded-xl border-2 border-border bg-background pl-10 pr-4 text-sm font-medium text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:border-brand-purple focus-visible:ring-2 focus-visible:ring-ring/30"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  name="sortBy"
                  defaultValue={params.sortBy ?? "createdAt"}
                  aria-label="Sort challenges by"
                  className="h-11 rounded-xl border-2 border-border bg-background px-3 text-sm font-semibold text-foreground outline-none transition hover:border-brand-purple/50 focus-visible:ring-2 focus-visible:ring-ring/30"
                >
                  <option value="createdAt">Newest first</option>
                  <option value="number">Challenge number</option>
                  <option value="title">Title A–Z</option>
                  <option value="points">Points</option>
                  <option value="difficulty">Difficulty</option>
                </select>

                <select
                  name="sortOrder"
                  defaultValue={params.sortOrder ?? "desc"}
                  aria-label="Sort order"
                  className="h-11 rounded-xl border-2 border-border bg-background px-3 text-sm font-semibold text-foreground outline-none transition hover:border-brand-purple/50 focus-visible:ring-2 focus-visible:ring-ring/30"
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>

                <button
                  type="submit"
                  className="h-11 rounded-xl border-2 border-brand-purple bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Apply
                </button>
              </div>
            </div>

            {/* Difficulty pills */}
            <div className="mt-4 flex flex-wrap gap-2 border-t border-dashed border-border pt-4">
              <Link
                href={filterHref({ difficulty: undefined })}
                aria-current={!params.difficulty ? "true" : undefined}
                className={`rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition ${
                  !params.difficulty
                    ? "border-foreground bg-foreground text-background"
                    : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                }`}
              >
                All levels
              </Link>
              {DIFFICULTY_ORDER.map((difficulty: Difficulty) => {
                const active = params.difficulty === difficulty;
                const meta = DIFFICULTY_META[difficulty];

                return (
                  <Link
                    key={difficulty}
                    href={filterHref({ difficulty })}
                    aria-current={active ? "true" : undefined}
                    className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition ${
                      active
                        ? "border-foreground bg-foreground text-background"
                        : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${meta.dot}`}
                      aria-hidden="true"
                    />
                    {meta.label}
                  </Link>
                );
              })}
            </div>
          </form>

          {/* Topics */}
          {topics.length > 0 ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Topics
              </span>
              <Link
                href={filterHref({ topic: undefined })}
                className={`rounded-full border border-border px-3 py-1 text-xs font-semibold transition ${
                  !params.topic
                    ? "border-brand-purple bg-brand-lavender/50 text-brand-purple-text"
                    : "bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                All topics
              </Link>
              {topics.map((topic) => {
                const active = params.topic === topic;

                return (
                  <Link
                    key={topic}
                    href={filterHref({ topic })}
                    className={`rounded-full border border-border px-3 py-1 text-xs font-semibold transition ${
                      active
                        ? "border-brand-purple bg-brand-lavender/50 text-brand-purple-text"
                        : "bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {topic}
                  </Link>
                );
              })}
              {hasFilters ? (
                <Link
                  href="/problems"
                  className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold text-accent-text transition hover:underline"
                >
                  <X className="size-3" />
                  Clear filters
                </Link>
              ) : null}
            </div>
          ) : null}

          {/* Results */}
          {problems.length === 0 ? (
            <div className="mt-6 rounded-[1.75rem] border-2 border-dashed border-border bg-card px-6 py-16 text-center">
              <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <Search className="size-7" />
              </span>
              <h3 className="font-heading text-xl font-extrabold tracking-tight text-foreground">
                No challenges match those filters
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Try a different search term, level or topic.
              </p>
              <Link
                href="/problems"
                className="mt-5 inline-flex items-center gap-2 rounded-xl border-2 border-border px-4 py-2 text-sm font-bold text-foreground transition hover:bg-muted"
              >
                Clear all filters
              </Link>
            </div>
          ) : (
            <div className="mt-6 overflow-hidden rounded-[1.75rem] border-2 border-border bg-card">
              <div className="hidden grid-cols-[56px_minmax(0,1fr)_120px_90px_40px] items-center gap-3 border-b border-border bg-muted/40 px-5 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground sm:grid">
                <span>Status</span>
                <span>Challenge</span>
                <span>Level</span>
                <span className="text-right">Points</span>
                <span />
              </div>

              <ul className="divide-y divide-border">
                {problems.map((problem) => (
                  <li key={problem.id}>
                    <Link
                      href={`/problems/${problem.slug}`}
                      className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-4 transition-colors hover:bg-muted/40 sm:grid-cols-[56px_minmax(0,1fr)_120px_90px_40px] sm:px-5"
                    >
                      <div className="hidden items-center gap-2 sm:flex">
                        {problem.isSolved ? (
                          <span className="flex size-5 items-center justify-center rounded-full bg-success text-background">
                            <Check size={12} strokeWidth={3} />
                          </span>
                        ) : (
                          <Circle className="size-4 text-border" />
                        )}
                        <span className="font-mono text-xs font-semibold tabular-nums text-muted-foreground">
                          {problem.number ? `#${problem.number}` : "—"}
                        </span>
                      </div>

                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-5 shrink-0 items-center justify-center sm:hidden">
                          {problem.isSolved ? (
                            <span className="flex size-5 items-center justify-center rounded-full bg-success text-background">
                              <Check size={12} strokeWidth={3} />
                            </span>
                          ) : (
                            <Circle className="size-4 text-border" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <h3 className="truncate font-heading text-[15px] font-bold tracking-tight text-foreground transition-colors group-hover:text-brand-purple-text">
                            {problem.title}
                          </h3>
                          <p className="mt-0.5 truncate text-xs font-medium text-muted-foreground">
                            {problem.topic ?? "General"}
                            {problem.isSolved ? (
                              <span className="ml-2 text-success">
                                · Solved
                              </span>
                            ) : null}
                          </p>
                        </div>
                      </div>

                      <div className="hidden sm:block">
                        <DifficultyBadge difficulty={problem.difficulty} />
                      </div>

                      <div className="flex flex-col items-end sm:block sm:text-right">
                        <span className="font-heading text-sm font-extrabold tabular-nums text-foreground">
                          {problem.points}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground sm:hidden">
                          pts
                        </span>
                        <span className="hidden text-[10px] font-bold uppercase tracking-wide text-muted-foreground sm:block">
                          pts
                        </span>
                      </div>

                      <div className="flex justify-end">
                        <span className="flex size-8 items-center justify-center rounded-lg border-2 border-border text-muted-foreground transition group-hover:border-brand-purple group-hover:bg-primary group-hover:text-primary-foreground">
                          <ArrowRight className="size-4" />
                        </span>
                      </div>

                      <div className="col-span-2 flex items-center gap-2 sm:hidden">
                        <DifficultyBadge difficulty={problem.difficulty} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {meta.totalPages > 1 ? (
            <nav
              aria-label="Problem pages"
              className="mt-6 flex flex-wrap items-center justify-between gap-3"
            >
              {meta.page > 1 ? (
                <Link
                  href={buildPageHref(meta.page - 1)}
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-border bg-card px-4 py-2 text-sm font-bold text-foreground transition hover:bg-muted"
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </Link>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-border px-4 py-2 text-sm font-bold text-muted-foreground/50">
                  <ChevronLeft className="size-4" />
                  Previous
                </span>
              )}

              <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Page {meta.page} of {meta.totalPages}
              </span>

              {meta.page < meta.totalPages ? (
                <Link
                  href={buildPageHref(meta.page + 1)}
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-border bg-card px-4 py-2 text-sm font-bold text-foreground transition hover:bg-muted"
                >
                  Next
                  <ChevronRight className="size-4" />
                </Link>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-border px-4 py-2 text-sm font-bold text-muted-foreground/50">
                  Next
                  <ChevronRight className="size-4" />
                </span>
              )}
            </nav>
          ) : null}
        </section>
      </ProblemsShell>
    </main>
  );
}

function ProblemsShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      {children}
    </div>
  );
}

function ProblemsSkeleton() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="bg-banner px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-6 w-36 animate-pulse rounded-lg bg-banner-foreground/10" />
          <div className="h-14 w-2/3 max-w-md animate-pulse rounded-xl bg-banner-foreground/10" />
          <div className="h-4 w-1/2 max-w-sm animate-pulse rounded-lg bg-banner-foreground/10" />
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="h-8 w-52 animate-pulse rounded-lg bg-muted" />
        <div className="mt-6 h-28 animate-pulse rounded-[1.5rem] bg-muted/60" />
        <div className="mt-6 space-y-2">
          {Array.from({ length: 7 }).map((_, index) => (
            <div
              key={index}
              className="h-16 animate-pulse rounded-xl bg-muted/60"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
