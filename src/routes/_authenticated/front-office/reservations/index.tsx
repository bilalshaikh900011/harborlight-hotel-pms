import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { StagedPage } from "@/components/staged-page";
import { createPageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_authenticated/front-office/reservations/")({
  validateSearch: z.object({ q: z.string().optional() }),
  head: () => createPageHead("Reservations | Avenor PMS", "Synthetic reservation records for the Avenor PMS prototype."),
  component: () => <StagedPage title="Reservations" description="The coherent synthetic reservation model is ready; the interactive list remains incomplete." />,
});
