import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  Code2,
  Cpu,
  Lightbulb,
  ListChecks,
  Tag,
  Trophy,
  User,
} from "lucide-react";

import { CodeWorkspace } from "@/components/problems/code-workspace";
import {
  DIFFICULTY_META,
  DifficultyBadge,
} from "@/components/problems/difficulty";
import { getProblemBySlug } from "@/services/problemsApi";
import type { ProblemDetail } from "@/utils/types";

export const metadata: Metadata = {
  title: "Solve a Problem | MiniCoders",
  description: "Read the problem statement and write your solution.",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function ProblemPageShell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-background px-4 py-6 text-foreground sm:px-6 lg:py-8">
      <div className="mx-auto max-w-[1500px]">{children}</div>
    </main>
  );
}

function StatementSection({
  number,
  title,
  icon,
  children,
}: {
  number: string;
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section>
      <h3 className="mb-2.5 flex items-center gap-2.5">
        <span className="font-mono text-[11px] font-bold text-brand-purple-text">
          {number}
        </span>
        <span className="flex size-7 items-center justify-center rounded-lg bg-brand-lavender/50 text-brand-purple-text">
          {icon}
        </span>
        <span className="font-heading text-base font-extrabold tracking-tight text-foreground">
          {title}
        </span>
      </h3>
      <div className="text-sm leading-7 text-foreground/85">{children}</div>
    </section>
  );
}

function ProblemSkeleton() {
  return (
    <ProblemPageShell>
      <div className="mb-6 h-5 w-44 animate-pulse rounded-full bg-muted" />
      <div className="mb-4 h-12 w-2/3 max-w-lg animate-pulse rounded-xl bg-muted" />
      <div className="mb-7 flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="h-7 w-24 animate-pulse rounded-full bg-muted"
          />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="h-[680px] animate-pulse rounded-[1.75rem] bg-muted/60" />
        <div className="h-[680px] animate-pulse rounded-[1.75rem] bg-muted/60" />
      </div>
    </ProblemPageShell>
  );
}

export default function ProblemDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ProblemSkeleton />}>
      <ProblemContent params={params} />
    </Suspense>
  );
}

async function ProblemContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let problem: ProblemDetail | null = null;
  let errorMessage: string | null = null;

  try {
    problem = await getProblemBySlug(slug);
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Failed to load problem";
  }

  if (errorMessage || !problem) {
    return (
      <ProblemPageShell>
        <div className="rounded-[1.75rem] border-2 border-border bg-card px-6 py-20 text-center">
          <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <Code2 className="size-7" />
          </span>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground">
            Challenge not found
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {errorMessage ?? "This challenge does not exist."}
          </p>
          <Link
            href="/problems"
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl border-2 border-border px-4 py-2 text-sm font-bold text-foreground transition hover:bg-muted"
          >
            <ArrowLeft className="size-4" />
            Back to challenges
          </Link>
        </div>
      </ProblemPageShell>
    );
  }

  const testCases = problem.testCases ?? [];
  const hints = problem.hints ?? [];
  const authorName = problem.author?.name ?? "MiniCoders";
  const difficultyMeta = DIFFICULTY_META[problem.difficulty];

  return (
    <ProblemPageShell>
      {/* Breadcrumb */}
      <div className="mb-5 flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
        <Link
          href="/problems"
          className="inline-flex shrink-0 items-center gap-1.5 font-semibold transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Challenge board
        </Link>
        <ChevronRight className="size-3.5 shrink-0" />
        <span className="truncate text-foreground">{problem.title}</span>
      </div>

      {/* Challenge header */}
      <header className="relative mb-6 overflow-hidden rounded-[1.75rem] border-2 border-border bg-card p-5 sm:p-7">
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 w-1.5 ${difficultyMeta.bar}`}
        />
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {problem.number ? (
                <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  Challenge #{problem.number}
                </span>
              ) : null}
              {problem.isSolved ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success-muted px-2.5 py-0.5 text-xs font-bold text-success">
                  <CheckCircle2 className="size-3.5" />
                  Solved
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-bold text-muted-foreground">
                  Open challenge
                </span>
              )}
            </div>

            <h1 className="mt-2 font-heading text-3xl font-extrabold leading-tight tracking-[-0.03em] text-foreground sm:text-4xl">
              {problem.title}
            </h1>

            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <DifficultyBadge difficulty={problem.difficulty} />
              {problem.topic ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                  <Tag className="size-3" />
                  {problem.topic}
                </span>
              ) : null}
            </div>
          </div>

          <dl className="grid shrink-0 grid-cols-3 gap-px overflow-hidden rounded-2xl border-2 border-border bg-border lg:w-auto">
            <div className="bg-background px-4 py-3 text-center sm:px-5">
              <dt className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                <Trophy className="size-3" />
                Points
              </dt>
              <dd className="mt-1 font-heading text-xl font-extrabold text-foreground">
                {problem.points}
              </dd>
            </div>
            <div className="bg-background px-4 py-3 text-center sm:px-5">
              <dt className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                <Clock className="size-3" />
                Time
              </dt>
              <dd className="mt-1 font-heading text-xl font-extrabold text-foreground">
                {problem.timeLimit}s
              </dd>
            </div>
            <div className="bg-background px-4 py-3 text-center sm:px-5">
              <dt className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                <Cpu className="size-3" />
                Memory
              </dt>
              <dd className="mt-1 font-heading text-xl font-extrabold text-foreground">
                {Math.round(problem.memoryLimit / 1024)} MB
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        {/* Statement */}
        <section className="overflow-hidden rounded-[1.75rem] border-2 border-border bg-card">
          <div className="flex items-center justify-between gap-2 border-b-2 border-border px-5 py-4">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-xl bg-brand-lavender/50 text-brand-purple-text">
                <Code2 className="size-4" />
              </span>
              <h2 className="font-heading text-base font-extrabold tracking-tight text-foreground">
                Problem statement
              </h2>
            </div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
              Read me first
            </span>
          </div>

          <div className="space-y-7 p-5 sm:p-6">
            <div className="whitespace-pre-wrap text-[15px] leading-7 text-foreground/90">
              {problem.description || "No description provided."}
            </div>

            {problem.inputFormat ? (
              <StatementSection
                number="01"
                title="Input format"
                icon={<ListChecks className="size-4" />}
              >
                <p className="whitespace-pre-wrap">{problem.inputFormat}</p>
              </StatementSection>
            ) : null}

            {problem.outputFormat ? (
              <StatementSection
                number="02"
                title="Output format"
                icon={<ListChecks className="size-4" />}
              >
                <p className="whitespace-pre-wrap">{problem.outputFormat}</p>
              </StatementSection>
            ) : null}

            {problem.constraints ? (
              <StatementSection
                number="03"
                title="Constraints"
                icon={<Cpu className="size-4" />}
              >
                <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border border-border bg-muted/40 p-3.5 font-mono text-xs leading-6 text-foreground">
                  {problem.constraints}
                </pre>
              </StatementSection>
            ) : null}

            {testCases.length > 0 ? (
              <StatementSection
                number="04"
                title="Examples"
                icon={<Code2 className="size-4" />}
              >
                <div className="space-y-3">
                  {testCases.map((testCase, index) => (
                    <div
                      key={testCase.id}
                      className="overflow-hidden rounded-xl border-2 border-border"
                    >
                      <div className="flex items-center justify-between border-b border-border bg-muted/40 px-3.5 py-2">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                          Example {index + 1}
                        </span>
                        <span className="flex gap-1" aria-hidden="true">
                          <span className="size-2 rounded-full bg-brand-orange" />
                          <span className="size-2 rounded-full bg-brand-yellow" />
                          <span className="size-2 rounded-full bg-success" />
                        </span>
                      </div>
                      <div className="grid gap-px bg-border sm:grid-cols-2">
                        <div className="bg-code-surface p-3.5">
                          <p className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-code-foreground/50">
                            Input
                          </p>
                          <pre className="max-h-40 overflow-auto whitespace-pre-wrap font-mono text-xs leading-6 text-code-foreground">
                            {testCase.input || "(no input)"}
                          </pre>
                        </div>
                        <div className="bg-code-surface p-3.5">
                          <p className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-brand-yellow">
                            Output
                          </p>
                          <pre className="max-h-40 overflow-auto whitespace-pre-wrap font-mono text-xs leading-6 text-code-foreground">
                            {testCase.expectedOutput || "(no output)"}
                          </pre>
                        </div>
                      </div>
                      {testCase.explanation ? (
                        <p className="border-t border-border bg-background px-3.5 py-2.5 text-xs leading-6 text-muted-foreground">
                          {testCase.explanation}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </StatementSection>
            ) : null}

            {hints.length > 0 ? (
              <StatementSection
                number="05"
                title="Hints"
                icon={<Lightbulb className="size-4" />}
              >
                <div className="rounded-xl border border-warning/30 bg-warning-muted p-3.5">
                  <ul className="space-y-2">
                    {hints.map((hint, index) => (
                      <li key={hint} className="flex gap-2.5 text-sm leading-6">
                        <span className="font-mono text-xs font-bold text-warning">
                          {index + 1}.
                        </span>
                        <span className="text-foreground/85">{hint}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </StatementSection>
            ) : null}
          </div>

          <div className="grid gap-px border-t-2 border-border bg-border text-xs sm:grid-cols-2">
            <div className="flex items-center gap-2.5 bg-background px-4 py-3">
              <span className="flex size-7 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <User className="size-3.5" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  Author
                </p>
                <p className="truncate text-sm font-bold text-foreground">
                  {authorName}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 bg-background px-4 py-3">
              <span className="flex size-7 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Clock className="size-3.5" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  Published
                </p>
                <p className="truncate text-sm font-bold text-foreground">
                  {formatDate(problem.createdAt)}
                </p>
              </div>
            </div>
          </div>
        </section>

        <CodeWorkspace problem={problem} />
      </div>
    </ProblemPageShell>
  );
}
