import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/messages";

export function EmptyState({ onClear, title = t.common.noResults }: { onClear?: () => void; title?: string }) {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center px-6 py-10 text-center">
      <span className="mb-3 flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground"><SearchX className="size-5" /></span>
      <h3 className="font-medium text-foreground">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{t.common.noResultsHint}</p>
      {onClear ? <Button variant="outline" size="sm" className="mt-4" onClick={onClear}>{t.common.clear}</Button> : null}
    </div>
  );
}
