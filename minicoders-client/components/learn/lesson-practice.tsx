"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  Bot,
  Loader2,
  Play,
  RotateCcw,
  Terminal,
} from "lucide-react";

const MonacoEditor = dynamic(
  () => import("@monaco-editor/react").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center gap-2 text-sm text-code-foreground/60">
        <Loader2 className="size-4 animate-spin" />
        Loading editor...
      </div>
    ),
  },
);

const MONACO_LANGUAGE: Record<string, string> = {
  python: "python",
  javascript: "javascript",
  c: "c",
  java: "java",
};

const FILE_NAME: Record<string, string> = {
  python: "practice.py",
  javascript: "practice.js",
  c: "practice.c",
  java: "Practice.java",
};

const RUNNABLE_LANGUAGE = "javascript";

type RunResult = { logs: string[]; error?: string };

const JS_RUNNER_SOURCE = `
self.onmessage = function (event) {
  var logs = [];
  var format = function (value) {
    if (typeof value === "string") return value;
    try { return JSON.stringify(value); } catch (e) { return String(value); }
  };
  var console = {
    log: function () {
      logs.push(Array.prototype.slice.call(arguments).map(format).join(" "));
    },
    warn: function () {
      logs.push(Array.prototype.slice.call(arguments).map(format).join(" "));
    },
    error: function () {
      logs.push(Array.prototype.slice.call(arguments).map(format).join(" "));
    }
  };
  try {
    var run = new Function("console", event.data);
    run(console);
    self.postMessage({ logs: logs });
  } catch (error) {
    self.postMessage({ logs: logs, error: error && error.message ? error.message : String(error) });
  }
};
`;

/**
 * Scratchpad for the lesson's real code sample. JavaScript runs in a short
 * lived Web Worker so children get real output without freezing the page;
 * other languages stay editable and can be checked with ASTA.
 */
export function LessonPractice({
  language,
  starterCode,
  referenceOutput,
}: {
  language: string;
  starterCode: string;
  referenceOutput?: string;
}) {
  const { resolvedTheme } = useTheme();
  const [code, setCode] = useState(starterCode);
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const workerRef = useRef<Worker | null>(null);

  const runnable = language === RUNNABLE_LANGUAGE;

  const stopWorker = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
  }, []);

  const run = useCallback(() => {
    if (!runnable) return;

    stopWorker();
    setRunning(true);
    setResult(null);

    try {
      const blob = new Blob([JS_RUNNER_SOURCE], { type: "text/javascript" });
      const url = URL.createObjectURL(blob);
      const worker = new Worker(url);
      workerRef.current = worker;

      const timeout = setTimeout(() => {
        worker.terminate();
        workerRef.current = null;
        URL.revokeObjectURL(url);
        setRunning(false);
        setResult({
          logs: [],
          error: "Time limit reached — check for an infinite loop.",
        });
      }, 2500);

      worker.onmessage = (event: MessageEvent<RunResult>) => {
        clearTimeout(timeout);
        worker.terminate();
        workerRef.current = null;
        URL.revokeObjectURL(url);
        setRunning(false);
        setResult({
          logs: event.data.logs ?? [],
          error: event.data.error,
        });
      };

      worker.onerror = () => {
        clearTimeout(timeout);
        worker.terminate();
        workerRef.current = null;
        URL.revokeObjectURL(url);
        setRunning(false);
        setResult({ logs: [], error: "Could not run this code." });
      };

      worker.postMessage(code);
    } catch {
      setRunning(false);
      setResult({ logs: [], error: "Could not start the runner." });
    }
  }, [code, runnable, stopWorker]);

  const reset = () => {
    stopWorker();
    setCode(starterCode);
    setResult(null);
    setRunning(false);
  };

  const outputText = result
    ? result.logs.length > 0
      ? result.logs.join("\n")
      : "(no output — try a console.log)"
    : "";

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-border bg-code-surface text-code-foreground">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-code-foreground/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <Terminal className="size-4 text-brand-yellow" />
          <span className="font-mono text-xs font-semibold text-code-foreground/75">
            {FILE_NAME[language] ?? "practice.txt"}
          </span>
          <span className="rounded-full bg-code-foreground/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-code-foreground/60">
            scratchpad
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {runnable ? (
            <button
              type="button"
              onClick={run}
              disabled={running}
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-on-accent bg-brand-yellow px-3.5 py-1.5 text-xs font-extrabold text-on-accent transition-transform duration-150 hover:translate-x-[1px] hover:translate-y-[1px] disabled:cursor-wait disabled:opacity-80"
            >
              {running ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Running
                </>
              ) : (
                <>
                  <Play className="size-3.5 fill-current" />
                  Run code
                </>
              )}
            </button>
          ) : (
            <Link
              href="/asta"
              className="inline-flex items-center gap-1.5 rounded-lg border border-code-foreground/20 px-3 py-1.5 text-xs font-bold text-code-foreground transition-colors hover:border-brand-yellow hover:text-brand-yellow"
            >
              <Bot className="size-3.5" />
              Ask ASTA to check it
            </Link>
          )}
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-code-foreground/20 px-3 py-1.5 text-xs font-bold text-code-foreground/75 transition-colors hover:text-code-foreground"
          >
            <RotateCcw className="size-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="h-[240px] w-full">
        <MonacoEditor
          height="100%"
          language={MONACO_LANGUAGE[language] ?? "plaintext"}
          value={code}
          onChange={(value) => setCode(value ?? "")}
          theme={resolvedTheme === "dark" ? "vs-dark" : "light"}
          loading={
            <div className="flex h-full items-center justify-center gap-2 text-sm text-code-foreground/60">
              <Loader2 className="size-4 animate-spin" />
              Loading editor...
            </div>
          }
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineHeight: 21,
            padding: { top: 12, bottom: 12 },
            scrollBeyondLastLine: false,
            overviewRulerLanes: 0,
            renderLineHighlight: "line",
            tabSize: 2,
            automaticLayout: true,
          }}
        />
      </div>

      <div className="border-t border-code-foreground/10 bg-code-foreground/5 px-4 py-3">
        <p className="mb-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-code-foreground/50">
          {runnable ? "Output" : "Reference output from the lesson"}
        </p>

        {runnable ? (
          result ? (
            result.error ? (
              <pre className="overflow-x-auto font-mono text-[13px] leading-6 text-destructive">
                <code>{result.error}</code>
              </pre>
            ) : (
              <pre className="overflow-x-auto font-mono text-[13px] leading-6 text-brand-yellow">
                <code>{outputText}</code>
              </pre>
            )
          ) : (
            <p className="text-xs leading-5 text-code-foreground/55">
              Write your code above, then press Run code to see real output.
            </p>
          )
        ) : referenceOutput ? (
          <pre className="overflow-x-auto font-mono text-[13px] leading-6 text-brand-yellow">
            <code>{referenceOutput}</code>
          </pre>
        ) : (
          <p className="text-xs leading-5 text-code-foreground/55">
            Python, C and Java lessons are checked with ASTA. Edit the code,
            then ask ASTA for feedback.
          </p>
        )}
      </div>
    </div>
  );
}
