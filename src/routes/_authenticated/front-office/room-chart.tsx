import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { StagedPage } from "@/components/staged-page";
import { createPageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_authenticated/front-office/room-chart")({
  validateSearch: z.object({ q: z.string().optional() }),
  head: () => createPageHead("Room Chart | Avenor PMS", "Synthetic 40-room chart for the Avenor PMS prototype."),
  component: () => <StagedPage title="Room Chart" description="The editable 40-room demo model is ready; the interactive chart remains incomplete." />,
});
