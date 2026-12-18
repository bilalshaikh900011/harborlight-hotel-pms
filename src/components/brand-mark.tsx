import { Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground", className)} aria-hidden="true">
      <Building2 className="size-5" strokeWidth={1.8} />
    </span>
  );
}
