import { useState, type FormEvent } from "react";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { ArrowRight, Eye, EyeOff, Fingerprint, LockKeyhole, ShieldCheck } from "lucide-react";
import { z } from "zod";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createPageHead } from "@/lib/page-head";
import { t } from "@/lib/messages";

const credentials = z.object({
  email: z.string().trim().email(t.auth.emailInvalid),
  password: z.string().min(1, t.auth.passwordRequired),
});

export const Route = createFileRoute("/login")({
  beforeLoad: ({ context }) => {
    if (context.auth.isAuthenticated) throw redirect({ to: "/dashboard" });
  },
  head: () =>
    createPageHead(
      "Staff Sign In | Global Palace Hotels & Banquets",
      "Secure team access to Global Palace hotel operations.",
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
      email: form.get("email"),
      password: form.get("password"),
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? t.auth.signInFailed);
      return;
    }

    setPending(true);
    try {
      await auth.login(parsed.data.email, parsed.data.password);
      await router.invalidate();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "";
      setError(
        /invalid login credentials/i.test(message)
          ? "The email or password is incorrect. Please try again."
          : /email not confirmed/i.test(message)
            ? "This staff account has not been verified yet. Please contact your administrator."
            : /network|fetch/i.test(message)
              ? "We could not reach the sign-in service. Check your connection and try again."
              : t.auth.signInFailed,
      );
      setPending(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f5f7] p-3 text-[#182536] sm:p-6 lg:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-1.5rem)] w-full max-w-[1440px] overflow-hidden rounded-[22px] border border-[#e5e8ed] bg-white shadow-[0_24px_80px_rgba(19,35,54,0.10)] sm:min-h-[calc(100vh-3rem)] lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative hidden min-h-[720px] flex-col justify-between overflow-hidden bg-[#101e30] p-12 text-white lg:flex xl:p-16">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_15%,rgba(190,157,99,0.22),transparent_38%),radial-gradient(ellipse_at_90%_85%,rgba(57,91,118,0.42),transparent_45%)]" />
          <div className="absolute -right-36 top-24 size-[520px] rounded-full border border-white/10" />
          <div className="absolute -right-20 top-40 size-[360px] rounded-full border border-[#c5a56b]/20" />
          <div className="absolute -right-4 top-56 size-[190px] rounded-full border border-white/10" />
          <div className="relative z-10 flex items-center gap-3">
            <BrandMark className="size-12 rounded-xl border border-[#d0b27c]/30 bg-[#c5a56b] text-[#152438]" />
            <div>
              <p className="text-[15px] font-semibold tracking-[0.16em]">GLOBAL PALACE</p>
              <p className="mt-0.5 text-[10px] tracking-[0.28em] text-[#cbb78e]">HOTELS & BANQUETS</p>
            </div>
          </div>

          <div className="relative z-10 max-w-xl pb-10">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-10 bg-[#c5a56b]" />
              <span className="text-[10px] font-semibold tracking-[0.3em] text-[#d4bd91]">PROPERTY OPERATIONS</span>
            </div>
            <h1 className="max-w-lg text-4xl font-light leading-[1.16] tracking-[-0.035em] xl:text-[52px]">
              Thoughtful hospitality.
              <span className="mt-2 block font-semibold text-[#d8c29b]">Precisely managed.</span>
            </h1>
            <p className="mt-6 max-w-md text-sm leading-7 text-[#b8c3cf]">
              A central workspace for the people who make every guest stay feel effortless.
            </p>
            <div className="mt-12 grid max-w-md grid-cols-2 gap-4 border-t border-white/15 pt-6">
              <div>
                <p className="text-[10px] tracking-[0.2em] text-[#c5a56b]">FRONT OFFICE</p>
                <p className="mt-2 text-sm text-white/85">Guest journey & room operations</p>
              </div>
              <div>
                <p className="text-[10px] tracking-[0.2em] text-[#c5a56b]">ONE PROPERTY</p>
                <p className="mt-2 text-sm text-white/85">A connected hotel workspace</p>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-[10px] tracking-[0.12em] text-[#9eacbb]">
            <span>HYDERABAD · PAKISTAN</span>
            <span>STAFF PORTAL</span>
          </div>
        </section>

        <section className="flex min-h-[680px] items-center justify-center px-6 py-12 sm:px-12 lg:px-14 xl:px-20">
          <div className="w-full max-w-[420px]">
            <div className="mb-12 flex items-center gap-3 lg:hidden">
              <BrandMark className="size-11 rounded-xl bg-[#17283d] text-[#d8bd8b]" />
              <div>
                <p className="text-sm font-bold tracking-[0.12em]">GLOBAL PALACE</p>
                <p className="text-[10px] tracking-[0.2em] text-[#9a8056]">HOTELS & BANQUETS</p>
              </div>
            </div>

            <div className="mb-8">
              <div className="mb-5 inline-flex size-11 items-center justify-center rounded-xl border border-[#e8dfcf] bg-[#faf7f1] text-[#9a8056]">
                <Fingerprint className="size-5" strokeWidth={1.6} />
              </div>
              <p className="mb-3 text-[10px] font-semibold tracking-[0.24em] text-[#9a8056]">SECURE TEAM ACCESS</p>
              <h2 className="text-[30px] font-semibold tracking-[-0.04em] text-[#17283d] sm:text-[34px]">Welcome back</h2>
              <p className="mt-3 text-sm leading-6 text-[#738091]">
                Sign in with your authorised hotel staff account to continue to the operations workspace.
              </p>
            </div>

            <form className="space-y-5" onSubmit={submit} noValidate>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-semibold text-[#344255]">Work email address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  placeholder="name@globalpalace.com"
                  required
                  disabled={pending}
                  className="h-12 rounded-lg border-[#dce1e7] bg-white px-4 text-sm shadow-none placeholder:text-[#a7b0bb] focus-visible:border-[#b59a6b] focus-visible:ring-[#b59a6b]/20"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-xs font-semibold text-[#344255]">Password</Label>
                  <span className="text-[10px] font-medium tracking-wide text-[#9a8056]">AUTHORISED PERSONNEL</span>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    required
                    disabled={pending}
                    className="h-12 rounded-lg border-[#dce1e7] bg-white px-4 pr-12 text-sm shadow-none placeholder:text-[#a7b0bb] focus-visible:border-[#b59a6b] focus-visible:ring-[#b59a6b]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#8290a0] transition-colors hover:text-[#17283d]"
                  >
                    {showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                  </button>
                </div>
              </div>

              {error ? (
                <p role="alert" aria-live="polite" className="rounded-lg border border-[#efd2cf] bg-[#fff6f5] px-3.5 py-3 text-xs leading-5 text-[#a33c35]">
                  {error}
                </p>
              ) : null}

              <Button
                type="submit"
                disabled={pending}
                className="group mt-2 h-12 w-full rounded-lg bg-[#17283d] text-sm font-semibold text-white shadow-[0_8px_18px_rgba(23,40,61,0.16)] transition-all hover:bg-[#223b57] disabled:opacity-70"
              >
                {pending ? "Verifying access…" : "Sign in to workspace"}
                {!pending ? <ArrowRight className="ml-2 size-4 transition-transform group-hover:translate-x-1" /> : null}
              </Button>
            </form>

            <div className="mt-8 flex items-start gap-3 border-t border-[#edf0f3] pt-6">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#9a8056]" />
              <p className="text-[11px] leading-5 text-[#8792a0]">
                {t.auth.secureAccessDetail} If you need access or a password reset, contact your hotel administrator.
              </p>
            </div>
            <p className="mt-10 text-center text-[10px] tracking-[0.12em] text-[#a4acb6]">
              GLOBAL PALACE HOTELS & BANQUETS <span className="mx-2">·</span> INTERNAL SYSTEM
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
