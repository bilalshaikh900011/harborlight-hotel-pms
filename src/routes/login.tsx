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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f4f1eb] px-4 py-8 text-[#282b31]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60" style={{ backgroundImage: "radial-gradient(#d8cfc1 0.7px, transparent 0.7px)", backgroundSize: "18px 18px" }} />
      <section className="relative grid w-full max-w-[960px] overflow-hidden rounded-[10px] border border-[#ded7cb] bg-white shadow-[0_22px_70px_rgba(52,43,31,0.13)] md:min-h-[570px] md:grid-cols-[0.92fr_1.08fr]">
        <aside className="relative flex flex-col justify-between overflow-hidden bg-[#252d3a] px-8 py-9 text-white md:px-11 md:py-11">
          <div aria-hidden="true" className="absolute -right-24 -top-24 size-72 rounded-full border border-white/10" />
          <div aria-hidden="true" className="absolute -right-12 -top-12 size-48 rounded-full border border-[#d6a45f]/25" />
          <div className="relative">
            <div className="mb-9 flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-md border border-[#d6a45f]/70 bg-white/5 text-[#e4b976]">
                <Hotel className="size-6" strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-[15px] font-semibold tracking-[0.13em]">GLOBAL PALACE</p>
                <p className="mt-1 text-[9px] tracking-[0.2em] text-[#d6b98e]">HOTELS & BANQUETS</p>
              </div>
            </div>
            <div className="mb-4 h-px w-14 bg-[#d6a45f]" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#e0b777]">Property Management System</p>
            <h1 className="mt-5 max-w-[340px] font-serif text-[32px] leading-[1.18] tracking-[0.01em] md:text-[38px]">Hospitality operations, <span className="text-[#e0b777]">beautifully connected.</span></h1>
            <p className="mt-5 max-w-[330px] text-[13px] leading-6 text-[#d0d4da]">A central workspace for reservations, front office, guest services and hotel operations.</p>
          </div>
          <div className="relative mt-12 space-y-4">
            <div className="flex items-center gap-3 text-[11px] text-[#e2e4e8]">
              <span className="flex size-8 items-center justify-center rounded border border-white/15 bg-white/5 text-[#e0b777]"><ShieldCheck className="size-4" /></span>
              Secure access for authorised hotel personnel
            </div>
            <div className="h-px bg-white/10" />
            <p className="text-[9px] tracking-[0.15em] text-[#aeb5c0]">GLOBAL PALACE HOTELS & BANQUETS</p>
          </div>
        </aside>

        <div className="flex flex-col justify-center px-7 py-10 sm:px-12 md:px-14">
          <div className="mb-9">
            <div className="mb-5 flex size-10 items-center justify-center rounded-md bg-[#fbf3e8] text-[#b77936]">
              <KeyRound className="size-[18px]" />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b77936]">Welcome back</p>
            <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.03em] text-[#292d34]">Sign in to your account</h2>
            <p className="mt-2 text-[12px] leading-5 text-[#85817b]">Enter your registered credentials to access the management system.</p>
          </div>

          <form onSubmit={submit} noValidate className="space-y-5">
            <div className="grid gap-2">
              <Label htmlFor="userId" className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#5c5c5a]">Email address</Label>
              <Input id="userId" name="userId" type="email" autoComplete="username" placeholder="name@globalpalace.com" required disabled={pending}
                className="h-12 rounded-md border-[#ded8ce] bg-[#fffdfa] px-3 text-[13px] shadow-none placeholder:text-[#b5afa6] focus-visible:border-[#c18a4c] focus-visible:ring-2 focus-visible:ring-[#c18a4c]/20" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password" className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#5c5c5a]">Password</Label>
              <div className="relative">
                <Input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" required disabled={pending}
                  className="h-12 rounded-md border-[#ded8ce] bg-[#fffdfa] px-3 pr-11 text-[13px] shadow-none placeholder:text-[#b5afa6] focus-visible:border-[#c18a4c] focus-visible:ring-2 focus-visible:ring-[#c18a4c]/20" />
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-[#8a8175] transition-colors hover:bg-[#f8f2e9] hover:text-[#a56f32]">{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
              </div>
            </div>
            {error && <p role="alert" aria-live="polite" className="rounded-md border border-[#e8b5aa] bg-[#fff7f5] px-3 py-2.5 text-[11px] leading-4 text-[#973c32]">{error}</p>}
            <Button type="submit" disabled={pending} className="h-12 w-full rounded-md border border-[#a87338] bg-[#b98243] text-[11px] font-bold tracking-[0.16em] text-white shadow-sm transition-colors hover:bg-[#a87338]">
              {pending ? "SIGNING IN…" : "LOGIN"}
            </Button>
          </form>

          <div className="mt-7 flex items-center justify-center gap-2 text-[10px] text-[#938c82]">
            <ShieldCheck className="size-3.5 text-[#b98243]" />
            Authorised personnel only · Secure system access
          </div>
          <p className="mt-9 border-t border-[#eee9e1] pt-5 text-center text-[9px] tracking-[0.08em] text-[#aaa49a]">© {new Date().getFullYear()} GLOBAL PALACE HOTELS & BANQUETS</p>
        </div>
      </section>
    </main>
  );
}
