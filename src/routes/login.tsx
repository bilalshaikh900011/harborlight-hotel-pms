import { useState, type FormEvent } from "react";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { Eye, EyeOff, LogIn, RotateCcw, ShieldCheck } from "lucide-react";
import { z } from "zod";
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
  head: () => createPageHead("User Login | Hotel Management System", "Authorised system login."),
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
        ? "The User ID or password is incorrect."
        : /email not confirmed/i.test(message)
          ? "This staff account has not been verified. Contact the system administrator."
          : /network|fetch/i.test(message)
            ? "The login service could not be reached. Check the connection and try again."
            : t.auth.signInFailed);
      setPending(false);
    }
  }

  return (
    <main className="ids-login-screen flex min-h-screen flex-col bg-[#d8d4ca] text-[#29251f]">
      <header className="flex min-h-[58px] items-center justify-between gap-4 border-b-[3px] border-[#9b4e19] bg-gradient-to-b from-[#f28b3b] to-[#d96920] px-4 py-2 text-white shadow-md sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center border border-white/60 bg-[#fff7ed] text-[17px] font-black tracking-tight text-[#a34d18] shadow-inner">H</div>
          <div><div className="text-[14px] font-extrabold tracking-[0.09em]">HOTEL MANAGEMENT SYSTEM</div><div className="text-[9px] font-semibold tracking-[0.2em] text-[#fff1df]">PROPERTY MANAGEMENT · SECURE ACCESS</div></div>
        </div>
        <div className="hidden text-right sm:block"><div className="text-[10px] font-bold tracking-[0.12em]">SYSTEM LOGIN</div><div className="text-[9px] text-[#ffe3c8]">AUTHORISED PERSONNEL ONLY</div></div>
      </header>

      <div className="flex min-h-8 items-center border-b border-[#b8ad9c] bg-[#eee9df] px-4 text-[10px] font-semibold tracking-[0.04em] text-[#655541] sm:px-6">
        HOME <span className="mx-2 text-[#b08c68]">›</span> USER AUTHENTICATION
      </div>

      <section className="flex flex-1 items-center justify-center px-3 py-8 sm:px-6">
        <div className="w-full max-w-[690px] border border-[#9f927e] bg-[#f5f3ed] shadow-[0_14px_38px_rgba(44,34,22,0.24)]">
          <div className="flex min-h-10 items-center justify-between border-b border-[#a75a22] bg-[#e4772b] px-4 text-white">
            <div className="flex items-center gap-2"><LogIn className="size-4" /><h1 className="text-[12px] font-bold tracking-[0.08em]">USER LOGIN</h1></div>
            <span className="text-[9px] font-semibold tracking-[0.12em] text-[#fff0df]">SECURITY CONTROL</span>
          </div>
          <div className="grid md:grid-cols-[1fr_300px]">
            <div className="border-b border-[#d1c8b9] p-5 sm:p-7 md:border-b-0 md:border-r">
              <div className="mb-5 border-b border-[#d8d0c4] pb-3">
                <h2 className="text-[15px] font-bold text-[#4a3c2d]">Welcome</h2>
                <p className="mt-1 text-[11px] text-[#7b7061]">Enter your registered staff credentials to continue.</p>
              </div>
              <form onSubmit={submit} noValidate className="space-y-4">
                <div className="grid gap-1.5">
                  <Label htmlFor="userId" className="text-[11px] font-bold text-[#5b4d3e]">USER ID</Label>
                  <Input id="userId" name="userId" type="email" autoComplete="username" placeholder="Enter User ID" required disabled={pending}
                    className="h-10 rounded-none border-[#b8ad9c] bg-white text-[12px] shadow-inner focus-visible:ring-1 focus-visible:ring-[#c96d2c]" />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="password" className="text-[11px] font-bold text-[#5b4d3e]">PASSWORD</Label>
                  <div className="relative">
                    <Input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter password" required disabled={pending}
                      className="h-10 rounded-none border-[#b8ad9c] bg-white pr-10 text-[12px] shadow-inner focus-visible:ring-1 focus-visible:ring-[#c96d2c]" />
                    <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-[#776753] hover:bg-[#f3eee5]">{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
                  </div>
                </div>
                {error && <p role="alert" aria-live="polite" className="border border-[#d9aaa2] bg-[#fff3f1] px-3 py-2 text-[11px] leading-5 text-[#973c32]">{error}</p>}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#d8d0c4] pt-4">
                  <p className="flex max-w-[220px] items-start gap-1.5 text-[9px] leading-4 text-[#857968]"><ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-[#9b805e]" />Credentials are verified securely by the authentication service.</p>
                  <div className="flex gap-2">
                    <Button type="reset" variant="outline" disabled={pending} onClick={() => setError("")} className="h-8 rounded-none border-[#b8ad9c] bg-[#eee9df] px-3 text-[10px] text-[#5a4b3b] hover:bg-white"><RotateCcw className="mr-1.5 size-3" />Clear</Button>
                    <Button type="submit" disabled={pending} className="h-8 rounded-none border border-[#a4551f] bg-[#d96e25] px-5 text-[10px] font-bold text-white shadow-sm hover:bg-[#c85f1b]">{pending ? "CHECKING…" : "LOGIN"}</Button>
                  </div>
                </div>
              </form>
            </div>
            <aside className="flex flex-col justify-between bg-[#ebe5da] p-5 sm:p-6">
              <div><div className="mb-3 flex size-11 items-center justify-center border border-[#c9b99f] bg-[#f8f5ef] text-[#a85c22]"><ShieldCheck className="size-5" /></div>
                <h3 className="text-[12px] font-bold text-[#584833]">SECURE SYSTEM ACCESS</h3>
                <p className="mt-2 text-[10px] leading-5 text-[#7d705e]">This system is intended for authorised hotel personnel. User permissions determine access to operational modules and records.</p>
              </div>
              <div className="mt-6 border-t border-[#d0c5b4] pt-3 text-[9px] leading-4 text-[#8a7c68]"><div className="font-bold tracking-[0.1em] text-[#76634b]">ACCESS NOTICE</div>Unauthorised access is not permitted. Please sign out after completing your work.</div>
            </aside>
          </div>
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#c7bba8] bg-[#e8dfd0] px-4 py-2 text-[9px] text-[#81725e]"><span>HOTEL MANAGEMENT SYSTEM</span><span>INTERNAL APPLICATION · SECURE LOGIN</span></footer>
        </div>
      </section>
      <footer className="flex min-h-8 items-center justify-between border-t border-[#b7aa96] bg-[#e8dfd0] px-4 text-[9px] text-[#81725e]"><span>System access portal</span><span>Business date and operational modules are available after login</span></footer>
    </main>
  );
}
