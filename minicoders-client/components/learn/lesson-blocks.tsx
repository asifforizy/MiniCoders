import { Info, Lightbulb } from "lucide-react";

import type { LessonBlock } from "@/lib/learn/types";
import { cn } from "@/lib/utils";

function InlineText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <code
              key={index}
              className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground"
            >
              {part.slice(1, -1)}
            </code>
          );
        }

        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

function CodeBlock({
  code,
  caption,
  output,
  language,
}: {
  code: string;
  caption?: string;
  output?: string;
  language: string;
}) {
  return (
    <figure className="overflow-hidden rounded-xl border border-code-foreground/10 bg-code-surface text-code-foreground shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-code-foreground/10 px-4 py-2.5">
        <span className="text-xs font-medium text-code-foreground/60">
          {caption ?? language}
        </span>
        <span className="rounded-full bg-code-foreground/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-code-foreground/60">
          {language}
        </span>
      </div>

      <pre className="overflow-x-auto p-4 text-[13px] leading-6">
        <code className="font-mono">{code}</code>
      </pre>

      {output ? (
        <div className="border-t border-code-foreground/10 bg-code-foreground/5 px-4 py-3">
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-code-foreground/50">
            Output
          </p>
          <pre className="overflow-x-auto font-mono text-[13px] leading-6 text-brand-yellow">
            <code>{output}</code>
          </pre>
        </div>
      ) : null}
    </figure>
  );
}

function NoteBlock({
  title,
  text,
  tone = "tip",
}: {
  title: string;
  text: string;
  tone?: "tip" | "warning" | "info";
}) {
  const Icon = tone === "tip" ? Lightbulb : Info;

  return (
    <aside
      className={cn(
        "flex gap-3 rounded-xl border p-4",
        tone === "warning" &&
          "border-warning/30 bg-warning-muted text-warning",
        tone === "info" &&
          "border-border bg-muted/40 text-foreground",
        tone === "tip" &&
          "border-primary/20 bg-primary/5 text-foreground"
      )}
    >
      <Icon
        className={cn(
          "mt-0.5 size-5 shrink-0",
          tone === "warning" ? "text-warning" : "text-brand-purple-text"
        )}
      />
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-1 text-sm leading-6 opacity-90">{text}</p>
      </div>
    </aside>
  );
}

function LessonBlockView({
  block,
  language,
}: {
  block: LessonBlock;
  language: string;
}) {
  switch (block.type) {
    case "heading":
      return (
        <h2 className="pt-2 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          {block.text}
        </h2>
      );

    case "paragraph":
      return (
        <p className="text-[15px] leading-7 text-foreground/85">
          <InlineText text={block.text} />
        </p>
      );

    case "list": {
      const ListTag = block.ordered ? "ol" : "ul";

      return (
        <ListTag
          className={cn(
            "space-y-2 pl-5 text-[15px] leading-7 text-foreground/85",
            block.ordered ? "list-decimal" : "list-disc"
          )}
        >
          {block.items.map((item) => (
            <li key={item} className="pl-1 marker:text-brand-purple-text">
              <InlineText text={item} />
            </li>
          ))}
        </ListTag>
      );
    }

    case "code":
      return (
        <CodeBlock
          code={block.code}
          caption={block.caption}
          output={block.output}
          language={block.language ?? language}
        />
      );

    case "note":
      return (
        <NoteBlock
          title={block.title}
          text={block.text}
          tone={block.tone}
        />
      );

    case "table":
      return (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[420px] border-collapse text-left text-sm">
            <thead className="bg-muted/60">
              <tr>
                {block.headers.map((header) => (
                  <th
                    key={header}
                    className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  className="border-t border-border even:bg-muted/20"
                >
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className="px-4 py-3 font-mono text-[13px] text-foreground/85"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export function LessonBlocks({
  blocks,
  language = "python",
}: {
  blocks: LessonBlock[];
  language?: string;
}) {
  return (
    <div className="space-y-5">
      {blocks.map((block, index) => (
        <LessonBlockView key={index} block={block} language={language} />
      ))}
    </div>
  );
}
