import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ShieldCheck } from "lucide-react";
import type { AdminStats } from "@/utils/types";

type AccountStatusCardProps = {
  statuses: AdminStats["statuses"];
};

export function AccountStatusCard({ statuses }: AccountStatusCardProps) {
  const total = statuses.active + statuses.blocked + statuses.deleted;

  const percentOf = (value: number) =>
    total === 0 ? 0 : Math.round((value / total) * 100);

  const rows = [
    {
      label: "Active",
      value: statuses.active,
      bar: "bg-emerald-500",
      dot: "bg-emerald-500",
    },
    {
      label: "Blocked",
      value: statuses.blocked,
      bar: "bg-destructive",
      dot: "bg-destructive",
    },
    {
      label: "Deleted",
      value: statuses.deleted,
      bar: "bg-muted-foreground/40",
      dot: "bg-muted-foreground/50",
    },
  ];

  return (
    <Card className="h-full [--card-spacing:--spacing(5)]">
      <CardHeader className="border-b border-border pb-4">
        <CardTitle className="text-sm font-semibold">Account health</CardTitle>
        <CardDescription className="text-xs">
          Status distribution across all {total.toLocaleString()} registered
          accounts
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-5 pt-5">
        <div className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-muted">
          {rows.map((row) =>
            row.value > 0 ? (
              <div
                key={row.label}
                className={row.bar}
                style={{ width: `${percentOf(row.value)}%` }}
                title={`${row.label}: ${row.value}`}
              />
            ) : null
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {rows.map((row) => (
            <div
              key={row.label}
              className="rounded-lg border border-border bg-background/40 p-3"
            >
              <div className="flex items-center gap-1.5">
                <span className={`size-1.5 rounded-full ${row.dot}`} />
                <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                  {row.label}
                </p>
              </div>

              <p className="mt-2 text-xl leading-none font-semibold tracking-tight tabular-nums">
                {row.value.toLocaleString()}
              </p>

              <p className="mt-1.5 text-[11px] text-muted-foreground">
                {percentOf(row.value)}% of accounts
              </p>
            </div>
          ))}
        </div>

        <div className="mt-auto flex items-start gap-2.5 rounded-lg bg-muted/60 p-3 text-[11px] leading-relaxed text-muted-foreground">
          <ShieldCheck className="mt-px size-3.5 shrink-0 text-emerald-500" />

          <p>
            <span className="font-medium text-foreground">
              {percentOf(statuses.active)}% of accounts are active.
            </span>{" "}
            {statuses.blocked > 0
              ? `${statuses.blocked} blocked account${
                  statuses.blocked === 1 ? " needs" : "s need"
                } review.`
              : "No accounts are currently blocked."}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
