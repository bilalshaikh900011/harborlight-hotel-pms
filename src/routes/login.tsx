import { useState, type FormEvent } from "react";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { Eye, EyeOff, LogIn, RotateCcw, ShieldCheck } from "lucide-react";
import { z } from "zod";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createPageHead } from "@/lib/page-head";
import { t } from "@/lib/messages";
import { loginWithPassword } from "@/lib/auth";

const credentials = z.object({
  userId: z.string().trim().email("Enter the staff User ID registered with the system."),
  password: z.string().min(1, t.auth.passwordRequired),
});

export const Route = createFileRoute("/login")({
  beforeLoad: ({ context }) => {
    if (context.auth.isAuthenticated) throw redirect({ to: "/dashboard" });
  },
  head: () => createPageHead(
    "User Login | Global Palace Hotels & Banquets",
    "Authorised staff login for Global Palace hotel operations.",
  ),
  component: LoginPage,
});

function LoginPage() {
  const auth = Route.useRouteContext().auth;
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setError("");
    const form = new FormData(event.currentTarget);
    const parsed = credentials.safeParse({
      userId: form.get("userId"),
      password: form.get("password"),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? t.auth.signInFailed);
      return;
    }

    setPending(true);
    try {
      await loginWithPassword(parsed.data.userId, parsed.data.password);
      await router.invalidate();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "";
      setError(
        /invalid login credentials/i.test(message)
          ? "The User ID or password is incorrect."
          : /email not confirmed/i.test(message)
            ? "This staff account has not been verified. Contact the system administrator."
            : /network|fetch/i.test(message)
              ? "The login service could not be reached. Check the connection and try again."
              : t.auth.signInFailed,
      );
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#e7e3d9] p-3 text-[#332c24]">
      <section className="w-full max-w-[470px] overflow-hidden border border-[#a99a84] bg-[#f8f6f1] shadow-[0_12px_34px_rgba(54,42,25,0.22)]">
        <header className="flex min-h-[58px] items-center gap-3 border-b border-[#a65b24] bg-[#e77b2c] px-4 py-2 text-white">
          <BrandMark className="size-10 rounded-sm border border-white/40 bg-[#fff4e8] text-[#a84f13]" />
          <div className="min-w-0">
            <h1 className="truncate text-[13px] font-bold tracking-[0.06em]">GLOBAL PALACE HOTELS & BANQUETS</h1>
            <p className="text-[10px] tracking-[0.13em] text-[#fff0df]">HYDERABAD · HOTEL MANAGEMENT SYSTEM</p>
          </div>
        </header>

        <div className="border-b border-[#d8cdbb] bg-[#eee8dd] px-4 py-2 text-[12px] font-semibold text-[#5d4b37]">
          User Login
        </div>

        <div className="px-5 py-6 sm:px-8">
          <div className="mb-5 flex items-center gap-2 border-b border-[#e0d8cc] pb-3">
            <LogIn className="size-4 text-[#a85c22]" />
            <div>
              <h2 className="text-[13px] font-bold text-[#514333]">Please enter your login details</h2>
              <p className="mt-0.5 text-[10px] text-[#827666]">Access is restricted to authorised hotel staff.</p>
            </div>
          </div>

          <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2 sm:grid-cols-[112px_1fr] sm:items-center">
              <Label htmlFor="userId" className="text-[12px] font-semibold text-[#574b3e]">User ID</Label>
              <Input id="userId" name="userId" type="email" autoComplete="username" placeholder="Enter registered staff User ID"
                required disabled={pending} className="h-9 rounded-sm border-[#bfb5a6] bg-white text-[12px] shadow-inner focus-visible:ring-[#c77a3b]" />
            </div>
            <div className="grid gap-2 sm:grid-cols-[112px_1fr] sm:items-center">
              <Label htmlFor="password" className="text-[12px] font-semibold text-[#574b3e]">Password</Label>
              <div className="relative">
                <Input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password"
                  placeholder="Enter password" required disabled={pending}
                  className="h-9 rounded-sm border-[#bfb5a6] bg-white pr-10 text-[12px] shadow-inner focus-visible:ring-[#c77a3b]" />
                <button type="button" onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-[#7c6d5b] hover:text-[#a85c22]">
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {error && <p role="alert" aria-live="polite" className="border border-[#d9aaa2] bg-[#fff3f1] px-3 py-2 text-[11px] leading-5 text-[#973c32]">{error}</p>}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e0d8cc] pt-4">
              <p className="flex max-w-[230px] items-start gap-1.5 text-[10px] leading-4 text-[#857968]">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-[#9b805e]" />
                Protected staff access. Credentials are verified securely by the authentication service.
              </p>
              <div className="flex gap-2">
                <Button type="reset" variant="outline" disabled={pending} onClick={() => setError("")}
                  className="h-8 rounded-sm border-[#bfb5a6] bg-[#f8f5ef] px-3 text-[11px] text-[#5a4b3b] hover:bg-white">
                  <RotateCcw className="mr-1.5 size-3.5" />Clear
                </Button>
                <Button type="submit" disabled={pending}
                  className="h-8 rounded-sm border border-[#a65b24] bg-[#d96e25] px-4 text-[11px] font-semibold text-white shadow-sm hover:bg-[#c85f1b]">
                  {pending ? "Checking…" : "Login"}
                </Button>
              </div>
            </div>
          </form>
        </div>
        <footer className="border-t border-[#d8cdbb] bg-[#eee8dd] px-4 py-2 text-center text-[9px] tracking-[0.08em] text-[#8a7b68]">
          GLOBAL PALACE HOTELS & BANQUETS · INTERNAL SYSTEM
        </footer>
      </section>
    </main>
  );
}
