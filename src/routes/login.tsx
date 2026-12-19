import { useState, type FormEvent } from "react";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { Eye, EyeOff, Hotel, ShieldCheck, KeyRound } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createPageHead } from "@/lib/page-head";
import { t } from "@/lib/messages";
import { loginWithPassword } from "@/lib/auth";

const credentials = z.object({
  userId: z.string().trim().email("Enter a valid registered email address."),
  password: z.string().min(1, t.auth.passwordRequired),
});

export const Route = createFileRoute("/login")({
  beforeLoad: ({ context }) => {
    if (context.auth.isAuthenticated) throw redirect({ to: "/dashboard" });
  },
  head: () => createPageHead("Login | Global Palace", "Secure hotel management system access."),
  component: LoginPage,
});

function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setError("");
    const form = new FormData(event.currentTarget);
    const parsed = credentials.safeParse({ userId: form.get("userId"), password: form.get("password") });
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
      setError(/invalid login credentials/i.test(message)
        ? "Invalid email address or password."
        : /email not confirmed/i.test(message)
          ? "This account has not been verified. Contact your system administrator."
          : /network|fetch/i.test(message)
            ? "The login service could not be reached. Check your connection."
            : t.auth.signInFailed);
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#e7e3d9] px-4 py-8 text-[#222]">
      <section className="w-full max-w-[430px] overflow-hidden border border-[#cfc7b9] bg-white shadow-[0_8px_28px_rgba(55,45,30,0.12)]">
        <div className="flex min-h-[54px] items-center gap-3 border-b border-[#c66b00] bg-[#ff8a00] px-5 text-white">
          <Hotel className="size-6 shrink-0" strokeWidth={1.8} />
          <div className="min-w-0">
            <p className="text-[13px] font-semibold tracking-[0.04em]">GLOBAL PALACE HOTELS &amp; BANQUETS</p>
            <p className="text-[9px] tracking-[0.12em] text-white/90">HOTEL MANAGEMENT SYSTEM</p>
          </div>
        </div>

        <div className="px-6 py-7 sm:px-8">
          <div className="mb-6 border-b border-[#e5dfd4] pb-4">
            <h1 className="text-[18px] font-semibold text-[#333]">User Login</h1>
            <p className="mt-1 text-[11px] text-[#777]">Enter your registered user credentials.</p>
          </div>

          <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-1.5">
              <Label htmlFor="userId" className="text-[11px] font-medium text-[#444]">User ID / Email</Label>
              <Input id="userId" name="userId" type="email" autoComplete="username" placeholder="Enter user ID or email" required disabled={pending}
                className="h-9 rounded-[3px] border-[#cfcfcf] bg-white px-2.5 text-[12px] shadow-none placeholder:text-[#999] focus-visible:border-[#ed850d] focus-visible:ring-1 focus-visible:ring-[#ed850d]/30" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="password" className="text-[11px] font-medium text-[#444]">Password</Label>
              <div className="relative">
                <Input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter password" required disabled={pending}
                  className="h-9 rounded-[3px] border-[#cfcfcf] bg-white px-2.5 pr-9 text-[12px] shadow-none placeholder:text-[#999] focus-visible:border-[#ed850d] focus-visible:ring-1 focus-visible:ring-[#ed850d]/30" />
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-[#777] hover:bg-[#fff3e4] hover:text-[#d87500]">{showPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}</button>
              </div>
            </div>
            {error && <p role="alert" aria-live="polite" className="border border-[#e8b5aa] bg-[#fff7f5] px-2.5 py-2 text-[11px] text-[#973c32]">{error}</p>}
            <div className="flex items-center justify-end border-t border-[#eee9e1] pt-4">
              <Button type="submit" disabled={pending} className="h-8 min-w-[94px] rounded-[3px] border border-[#c66b00] bg-[#ff8a00] px-4 text-[11px] font-semibold text-white shadow-none hover:bg-[#e87900]">
                {pending ? "SIGNING IN…" : "LOGIN"}
              </Button>
            </div>
          </form>

          <div className="mt-5 flex items-center gap-1.5 border-t border-[#eee9e1] pt-3 text-[10px] text-[#777]">
            <ShieldCheck className="size-3.5 text-[#e87900]" />
            Authorised personnel only · Secure system access
          </div>
        </div>
        <div className="border-t border-[#d5c7ad] bg-[#fbf0d9] px-5 py-2 text-center text-[9px] text-[#746b5e]">
          © {new Date().getFullYear()} GLOBAL PALACE HOTELS &amp; BANQUETS
        </div>
      </section>
    </main>
  );
}
