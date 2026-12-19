import { useState, type FormEvent } from "react";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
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
  head: () => createPageHead("Login | Global Palace", "Authorised system login."),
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
    <main className="flex min-h-screen items-center justify-center bg-white px-4 py-10 text-[#292929]">
      <section className="w-full max-w-[360px]">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center border border-[#e77b2c] text-[20px] font-bold text-[#e77b2c]">G</div>
          <h1 className="text-[19px] font-semibold tracking-[0.04em] text-[#3f3a35]">GLOBAL PALACE</h1>
          <p className="mt-1 text-[10px] font-medium tracking-[0.18em] text-[#e77b2c]">HOTEL MANAGEMENT SYSTEM</p>
        </div>

        <form onSubmit={submit} noValidate className="space-y-5">
          <div className="grid gap-2">
            <Label htmlFor="userId" className="text-[11px] font-semibold tracking-[0.08em] text-[#d96d22]">EMAIL ADDRESS</Label>
            <Input id="userId" name="userId" type="email" autoComplete="username" placeholder="Enter your email address" required disabled={pending}
              className="h-11 rounded-sm border-[#e7a16f] bg-white px-3 text-[13px] shadow-none placeholder:text-[#aaa29a] focus-visible:border-[#e77b2c] focus-visible:ring-1 focus-visible:ring-[#e77b2c]" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password" className="text-[11px] font-semibold tracking-[0.08em] text-[#d96d22]">PASSWORD</Label>
            <div className="relative">
              <Input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" required disabled={pending}
                className="h-11 rounded-sm border-[#e7a16f] bg-white px-3 pr-11 text-[13px] shadow-none placeholder:text-[#aaa29a] focus-visible:border-[#e77b2c] focus-visible:ring-1 focus-visible:ring-[#e77b2c]" />
              <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[#d96d22] hover:bg-[#fff7f1]">{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
            </div>
          </div>
          {error && <p role="alert" aria-live="polite" className="border border-[#e8b5aa] bg-[#fff7f5] px-3 py-2 text-[11px] leading-4 text-[#973c32]">{error}</p>}
          <Button type="submit" disabled={pending} className="h-11 w-full rounded-sm border border-[#cf641d] bg-[#e77b2c] text-[11px] font-bold tracking-[0.1em] text-white shadow-none hover:bg-[#d96d22]">
            {pending ? "PLEASE WAIT…" : "ACCESS SYSTEM"}
          </Button>
        </form>
        <p className="mt-7 text-center text-[10px] text-[#aaa29a]">Authorised Personnel Only</p>
      </section>
    </main>
  );
}
