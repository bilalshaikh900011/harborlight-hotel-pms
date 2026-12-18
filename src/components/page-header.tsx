import type { ReactNode } from "react";
import { t } from "@/lib/messages";

export function PageHeader({ title, subtitle, actions, demo = true }: { title: string; subtitle: string; actions?: ReactNode; demo?: boolean }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-foreground sm:text-2xl">{title}</h1>
          {demo ? <span className="rounded border border-warning/30 bg-warning-soft px-1.5 py-0.5 text-[10px] font-bold tracking-[0.12em] text-warning-foreground">{t.common.demo}</span> : null}
        </div>
        <p className="mt-1 max-w-3xl text-sm leading-5 text-muted-foreground">{subtitle}</p>
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2" data-print-hidden="true">{actions}</div> : null}
    </div>
  );
}
