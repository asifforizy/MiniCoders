import type { ReactNode } from "react";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";

type FilterBarProps = {
  children: ReactNode;
  note?: ReactNode;
};

export function FilterBar({ children, note }: FilterBarProps) {
  return (
    <form
      method="GET"
      className="rounded-xl bg-card p-3 shadow-xs ring-1 ring-foreground/10"
    >
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        {children}
      </div>

      {note ? (
        <p className="mt-2.5 border-t border-border pt-2.5 text-[11px] text-muted-foreground">
          {note}
        </p>
      ) : null}
    </form>
  );
}

type SearchFieldProps = {
  name: string;
  defaultValue?: string;
  placeholder: string;
};

export function SearchField({
  name,
  defaultValue,
  placeholder,
}: SearchFieldProps) {
  return (
    <div className="relative flex-1">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

      <Input
        type="text"
        name={name}
        defaultValue={defaultValue ?? ""}
        placeholder={placeholder}
        className="h-9 pl-9"
      />
    </div>
  );
}
