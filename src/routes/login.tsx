import { useState, type FormEvent } from "react";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { Eye, EyeOff, LogIn, RotateCcw } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createPageHead } from "@/lib/page-head";
import { t } from "@/lib/messages";
import { loginWithPassword } from "@/lib/auth";

const credentials = z.object({
  userId: z.string().trim().email("Enter the registered staff User ID."),
  password: z.string().min(1, t.auth.passwordRequired),
});

export const Route = createFileRoute("/login")({
  beforeLoad: ({ context }) => {
    if (context.auth.isAuthenticated) throw redirect({ to: "/dashboard" });
  },
  head: () => createPageHead("User Login | Hotel Management System", "Authorised system login."),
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
        ? "Invalid User ID or password."
        : /email not confirmed/i.test(message)
          ? "This account has not been verified. Contact your system administrator."
          : /network|fetch/i.test(message)
            ? "The login service could not be reached. Check your connection."
            : t.auth.signInFailed);
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col bg-[#f8f8f6] text-[#292929]">
      <header className="flex min-h-[58px] flex-wrap items-center gap-3 border-b border-[#9c5b25] bg-[#e77b2c] px-3 py-2 text-white shadow-sm sm:px-4">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center border border-white/60 bg-white text-[15px] font-bold text-[#b65e20]">H</div>
          <div className="min-w-0"><div className="truncate text-[14px] font-bold tracking-[0.08em]">HOTEL MANAGEMENT SYSTEM</div><div className="text-[10px] font-medium tracking-[0.14em] text-[#fff0df]">USER AUTHENTICATION</div></div>
        </div>
        <div className="hidden text-right text-[10px] text-white/90 sm:block"><div className="font-semibold">SECURE ACCESS</div><div className="text-[9px] text-[#fff0df]">AUTHORISED USERS ONLY</div></div>
      </header>

      <section className="flex flex-1 items-center justify-center px-3 py-8">
        <div className="w-full max-w-[410px] border border-[#c8bca9] bg-white shadow-[0_3px_12px_rgba(52,43,31,0.12)]">
          <div className="flex min-h-9 items-center justify-between border-b border-[#b45d20] bg-[#e77b2c] px-3 text-white">
            <div className="flex items-center gap-2"><LogIn className="size-4" /><h1 className="text-[12px] font-bold tracking-[0.06em]">USER LOGIN</h1></div>
            <span className="text-[9px] font-medium tracking-[0.08em]">FRONT OFFICE SYSTEM</span>
          </div>
          <div className="px-4 py-5 sm:px-6">
            <div className="mb-4 border-b border-[#e7e1d8] pb-3">
              <h2 className="text-[13px] font-bold text-[#51483e]">Login to continue</h2>
              <p className="mt-1 text-[10px] text-[#82786b]">Enter your assigned staff credentials.</p>
            </div>
            <form onSubmit={submit} noValidate className="space-y-3.5">
              <div className="grid gap-1.5">
                <Label htmlFor="userId" className="text-[10px] font-bold tracking-[0.04em] text-[#5c5145]">USER ID</Label>
                <Input id="userId" name="userId" type="email" autoComplete="username" placeholder="Enter User ID" required disabled={pending}
                  className="h-9 rounded-none border-[#c9c2b7] bg-white text-[12px] shadow-inner focus-visible:ring-1 focus-visible:ring-[#e77b2c]" />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="password" className="text-[10px] font-bold tracking-[0.04em] text-[#5c5145]">PASSWORD</Label>
                <div className="relative">
                  <Input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter password" required disabled={pending}
                    className="h-9 rounded-none border-[#c9c2b7] bg-white pr-10 text-[12px] shadow-inner focus-visible:ring-1 focus-visible:ring-[#e77b2c]" />
                  <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-[#776f64] hover:bg-[#f6f2ec]">{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
                </div>
              </div>
              {error && <p role="alert" aria-live="polite" className="border border-[#d9aaa2] bg-[#fff4f2] px-3 py-2 text-[10px] leading-4 text-[#973c32]">{error}</p>}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e7e1d8] pt-3">
                <span className="text-[9px] text-[#8a8176]">Please keep your password confidential.</span>
                <div className="flex gap-2">
                  <Button type="reset" variant="outline" disabled={pending} onClick={() => setError("")} className="h-8 rounded-none border-[#c9c2b7] bg-[#f4f1eb] px-3 text-[10px] text-[#5c5145] hover:bg-white"><RotateCcw className="mr-1 size-3" />CLEAR</Button>
                  <Button type="submit" disabled={pending} className="h-8 rounded-none border border-[#b45d20] bg-[#e77b2c] px-4 text-[10px] font-bold text-white shadow-sm hover:bg-[#d96d22]">{pending ? "PLEASE WAIT…" : "LOGIN"}</Button>
                </div>
              </div>
            </form>
          </div>
          <div className="flex min-h-8 items-center justify-between border-t border-[#ddd5c9] bg-[#f1eee8] px-3 text-[9px] text-[#81776a]"><span>HOTEL MANAGEMENT SYSTEM</span><span>SECURE USER SESSION</span></div>
        </div>
      </section>
      <footer className="flex min-h-8 items-center justify-between border-t border-[#dedbd4] bg-[#f0eee9] px-3 text-[9px] text-[#82786b]"><span>System Access</span><span>Authorised Personnel Only</span></footer>
    </main>
  );
}
