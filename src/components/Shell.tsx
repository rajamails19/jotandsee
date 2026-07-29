import { Link, useRouterState } from "@tanstack/react-router";
import { Sparkles, Grid3x3, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

export function Shell({ children }: { children: React.ReactNode }) {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const { user } = useAuth();
  const isJot = path === "/" || path.startsWith("/jot");
  const isCat = path.startsWith("/categories") || path.startsWith("/category");

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 pt-5 px-4 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 glass rounded-full px-5 py-3">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[image:var(--gradient-primary)] text-primary-foreground shadow-[var(--shadow-glow)]">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="font-display text-xl tracking-tight">
              <span className="gradient-text">Jotify</span>
            </span>
          </Link>

          <nav className="flex items-center gap-1 rounded-full bg-white/40 p-1 backdrop-blur">
            <Link
              to="/"
              className={
                "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition " +
                (isJot
                  ? "bg-[image:var(--gradient-primary)] text-primary-foreground shadow-[var(--shadow-glow)]"
                  : "text-muted-foreground hover:text-foreground")
              }
            >
              <Sparkles className="h-4 w-4" /> Jot-Down
            </Link>
            <Link
              to="/categories"
              className={
                "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition " +
                (isCat
                  ? "bg-[image:var(--gradient-primary)] text-primary-foreground shadow-[var(--shadow-glow)]"
                  : "text-muted-foreground hover:text-foreground")
              }
            >
              <Grid3x3 className="h-4 w-4" /> Categories
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-muted-foreground sm:inline">
              {user?.email}
            </span>
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                toast.success("See you soon ✨");
              }}
              className="grid h-9 w-9 place-items-center rounded-full glass text-muted-foreground hover:text-foreground"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-32 pt-8 sm:px-8">{children}</main>
    </div>
  );
}
