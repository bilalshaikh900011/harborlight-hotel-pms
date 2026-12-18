import { createFileRoute, redirect } from "@tanstack/react-router";
import { createPageHead } from "@/lib/page-head";

export const Route = createFileRoute("/")({
  beforeLoad: ({ context }) => {
    throw redirect({ to: context.auth.isAuthenticated ? "/dashboard" : "/login" });
  },
  head: () => createPageHead("Avenor Hotel PMS", "Secure access to the Avenor hotel operations prototype."),
  component: () => null,
});
