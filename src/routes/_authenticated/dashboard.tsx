import { createFileRoute } from "@tanstack/react-router";
import { StagedPage } from "@/components/staged-page";
import { createPageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_authenticated/dashboard")({ head: () => createPageHead("Dashboard | Avenor PMS", "Synthetic front desk overview for the demo hotel."), component: () => <StagedPage title="Front desk overview" description="The reconciled dashboard is not yet assembled in this incomplete milestone." /> });
