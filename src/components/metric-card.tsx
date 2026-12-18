import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function MetricCard({ label, value, detail, icon: Icon, emphasis = false }: { label: string; value: string; detail: string; icon: LucideIcon; emphasis?: boolean }) {
  return (
    <article className="surface relative overflow-hidden p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className={cn("numeric mt-2 text-[1.65rem] leading-none font-semibold tracking-[-0.035em]", emphasis ? "text-primary" : "text-foreground")}>{value}</p>
        </div>
        <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-md", emphasis ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground")}>
          <Icon className="size-4" strokeWidth={1.8} />
        </span>
      </div>
      <p className="mt-2 truncate text-[11px] text-muted-foreground">{detail}</p>
    </article>
  );
}
