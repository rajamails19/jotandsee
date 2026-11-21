import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import heroMascot from "@/assets/hero-mascot.jpg";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in · Jotify" },
      {
        name: "description",
        content: "Sign in to Jotify to jot down your daily learnings.",
      },
      { property: "og:title", content: "Sign in · Jotify" },
      {
        property: "og:description",
        content: "Sign in to Jotify to jot down your daily learnings.",
      },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/" });
    });

    // Browsers may restore this page from the back-forward cache after an
    // OAuth error page. Reset transient UI state when that happens.
    const resetBusyState = () => setBusy(false);
    window.addEventListener("pageshow", resetBusyState);

    return () => window.removeEventListener("pageshow", resetBusyState);
  }, [navigate]);

  async function handleEmail(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const redirectTo = `${window.location.origin}/auth`;
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectTo },
        });
        if (error) throw error;

        if (!data.session) {
          toast.success("Account created! Check your email to confirm your account.");
          setMode("signin");
          return;
        }

        toast.success("Welcome! You're in ✨");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
      navigate({ to: "/" });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth`,
        },
      });
      if (error) throw error;
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Google sign-in failed");
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-[100dvh] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <img
          src={heroMascot}
          alt="Jotify mascot with a glowing notebook on a pastel cloud"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-[oklch(0.6_0.2_305/0.3)] via-transparent to-[oklch(0.8_0.15_25/0.25)]" />
        <div className="absolute bottom-10 left-10 right-10 glass rounded-3xl p-6">
          <p className="font-display text-2xl leading-tight">
            <span className="gradient-text">Jot it. Sort it. Sparkle it.</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Tiny learnings, cinematic revisits. Auto-organized by category.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-10 sm:p-12">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center gap-2 sm:mb-8">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[image:var(--gradient-primary)] text-primary-foreground shadow-[var(--shadow-glow)]">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="font-display text-2xl">
              <span className="gradient-text">Jotify</span>
            </span>
          </div>

          <h1 className="font-display text-3xl leading-tight sm:text-4xl md:text-5xl">
            {mode === "signin" ? "Welcome back." : "Start your notebook."}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            {mode === "signin"
              ? "Sign in to keep jotting."
              : "One home for Spanish, Piano, Chess, AI, Rubik — anything."}
          </p>

          <form onSubmit={handleEmail} className="mt-7 space-y-3 sm:mt-8">
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              autoCorrect="off"
              /* text-base (16px) keeps iOS from zooming the page on focus */
              className="glass w-full rounded-2xl px-5 py-3.5 text-base outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring sm:text-sm"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Password (min 6 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              className="glass w-full rounded-2xl px-5 py-3.5 text-base outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring sm:text-sm"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-2xl bg-[image:var(--gradient-primary)] px-5 py-3.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow)] transition hover:opacity-95 disabled:opacity-60"
            >
              {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="h-px flex-1 bg-border" /> or <div className="h-px flex-1 bg-border" />
          </div>

          <button
            onClick={handleGoogle}
            disabled={busy}
            className="glass w-full rounded-2xl px-5 py-3.5 text-sm font-medium transition hover:bg-white/70 disabled:opacity-60"
          >
            Continue with Google
          </button>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "signin" ? "New here?" : "Already have an account?"}{" "}
            <button
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
              className="font-semibold text-foreground underline underline-offset-4"
            >
              {mode === "signin" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
