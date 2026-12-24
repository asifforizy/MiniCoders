import type { ReactNode } from "react";

/** Small editorial section label shared by the homepage sections. */
export function SectionTag({
  index,
  children,
}: {
  index: string;
  children: ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple-text">
      <span className="text-accent-text">{index}</span>
      <span aria-hidden="true" className="h-px w-6 bg-brand-purple/40" />
      {children}
    </span>
  );
}
