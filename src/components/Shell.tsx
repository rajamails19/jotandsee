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
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-8 sm:pt-5">
        <div className="glass mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full px-3 py-2 sm:gap-4 sm:px-5 sm:py-3">
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[image:var(--gradient-primary)] text-primary-foreground shadow-[var(--shadow-glow)]">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="hidden font-display text-xl tracking-tight min-[420px]:inline">
              <span className="gradient-text">Jotify</span>
            </span>
          </Link>

          <nav className="flex items-center gap-1 rounded-full bg-white/40 p-1 backdrop-blur">
            <Link
              to="/"
              className={
                "flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition sm:px-4 " +
                (isJot
                  ? "bg-[image:var(--gradient-primary)] text-primary-foreground shadow-[var(--shadow-glow)]"
                  : "text-muted-foreground hover:text-foreground")
              }
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Jot-Down</span>
            </Link>
            <Link
              to="/categories"
              className={
                "flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition sm:px-4 " +
                (isCat
                  ? "bg-[image:var(--gradient-primary)] text-primary-foreground shadow-[var(--shadow-glow)]"
                  : "text-muted-foreground hover:text-foreground")
              }
            >
              <Grid3x3 className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Categories</span>
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden max-w-[140px] truncate text-xs text-muted-foreground lg:inline">
              {user?.email}
            </span>
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                toast.success("See you soon ✨");
              }}
              className="glass grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:text-foreground"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-3 pb-32 pt-6 sm:px-8 sm:pt-8">{children}</main>
    </div>
  );
}
