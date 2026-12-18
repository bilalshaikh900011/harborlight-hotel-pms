import { useState, type FormEvent } from "react";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { z } from "zod";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createPageHead } from "@/lib/page-head";
import { t } from "@/lib/messages";

const credentials = z.object({ email: z.string().trim().email(t.auth.emailInvalid), password: z.string().min(1, t.auth.passwordRequired) });

export const Route = createFileRoute("/login")({
  beforeLoad: ({ context }) => {
    if (context.auth.isAuthenticated) throw redirect({ to: "/dashboard" });
  },
  head: () => createPageHead("Sign in | Avenor Hotel PMS", "Secure staff sign-in for the Avenor hotel operations prototype."),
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
    setError("");
    const form = new FormData(event.currentTarget);
    const parsed = credentials.safeParse({ email: form.get("email"), password: form.get("password") });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? t.auth.signInFailed);
      return;
    }
    setPending(true);
    try {
      await auth.login(parsed.data.email, parsed.data.password);
      await router.invalidate();
    } catch {
      setError(t.auth.signInFailed);
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-5">
      <div className="w-full max-w-md">
        <div className="mb-7 flex items-center gap-3"><BrandMark className="bg-primary text-primary-foreground" /><div><p className="font-semibold">{t.brand.name}</p><p className="text-xs tracking-[0.1em] text-muted-foreground uppercase">{t.brand.product}</p></div></div>
        <section className="surface p-6 sm:p-8">
          <span className="mb-5 flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground"><LockKeyhole className="size-5" /></span>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">{t.auth.welcome}</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{t.auth.signInSubtitle}</p>
          <form className="mt-6 space-y-4" onSubmit={submit} noValidate>
            <div className="space-y-2"><Label htmlFor="email">{t.auth.email}</Label><Input id="email" name="email" type="email" autoComplete="username" placeholder={t.auth.emailPlaceholder} required /></div>
            <div className="space-y-2"><Label htmlFor="password">{t.auth.password}</Label><div className="relative"><Input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder={t.auth.passwordPlaceholder} className="pr-10" required /><Button type="button" variant="ghost" size="icon" className="absolute top-0 right-0" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}>{showPassword ? <EyeOff /> : <Eye />}</Button></div></div>
            {error ? <p role="alert" className="rounded-md border border-destructive/20 bg-danger-soft px-3 py-2 text-sm text-destructive">{error}</p> : null}
            <Button type="submit" className="w-full" disabled={pending}>{pending ? t.auth.signingIn : t.auth.signIn}</Button>
          </form>
          <p className="mt-5 text-xs leading-5 text-muted-foreground">{t.auth.secureAccessDetail}</p>
        </section>
        <p className="mt-5 text-center text-xs text-muted-foreground">{t.auth.noDefaultCredential}</p>
      </div>
    </main>
  );
}
