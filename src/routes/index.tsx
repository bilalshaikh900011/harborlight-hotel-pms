import { createFileRoute, redirect } from "@tanstack/react-router";
import { createPageHead } from "@/lib/page-head";

export const Route = createFileRoute("/")({
  beforeLoad: ({ context }) => {
    throw redirect({ to: context.auth.isAuthenticated ? "/dashboard" : "/login" });
  },
  head: () => createPageHead("Global Palace Hotels & Banquets", "Hotel management system for Global Palace Hyderabad."),
  component: () => null,
});
