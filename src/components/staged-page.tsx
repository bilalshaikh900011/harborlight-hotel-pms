import { Construction } from "lucide-react";
import { PageHeader } from "./page-header";

export function StagedPage({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <PageHeader title={title} subtitle={description} />
      <section className="surface flex min-h-64 flex-col items-center justify-center p-8 text-center">
        <span className="mb-4 flex size-11 items-center justify-center rounded-lg bg-muted text-muted-foreground"><Construction className="size-5" /></span>
        <h2 className="font-semibold">Staged prototype module</h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">This screen is intentionally marked incomplete. It does not save operational data or simulate a live hotel workflow.</p>
      </section>
    </div>
  );
}
