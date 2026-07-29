import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Shell } from "@/components/Shell";
import { prettyCategory, styleFor, type Note } from "@/lib/notes";
import { ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/categories")({
  head: () => ({
    meta: [
      { title: "Categories · Jotify" },
      {
        name: "description",
        content: "Every category, beautifully sorted. Open one to travel day-by-day.",
      },
      { property: "og:title", content: "Categories · Jotify" },
      {
        property: "og:description",
        content: "Every category, beautifully sorted. Open one to travel day-by-day.",
      },
    ],
  }),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState<Note[]>([]);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("jots")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setNotes((data ?? []) as Note[]);
        setBusy(false);
      });
  }, [user]);

  const grouped = useMemo(() => {
    const map = new Map<string, Note[]>();
    for (const n of notes) {
      if (!n.category) continue; // Skip notes without category
      const k = n.category.toLowerCase();
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(n);
    }
    return Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length);
  }, [notes]);

  if (loading || !user)
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="glass rounded-full px-6 py-3 text-sm text-muted-foreground">
          Loading…
        </div>
      </div>
    );

  return (
    <Shell>
      <section className="mb-10">
        <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs text-muted-foreground">
          All your worlds
        </span>
        <h1 className="mt-3 font-display text-5xl leading-[1.05] sm:text-6xl">
          <span className="gradient-text">Categories.</span>
        </h1>
        <p className="mt-3 max-w-lg text-muted-foreground">
          Every jot you've made, sorted into its own little universe.
        </p>
      </section>

      {busy ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass h-40 animate-pulse rounded-3xl" />
          ))}
        </div>
      ) : grouped.length === 0 ? (
        <div className="glass rounded-4xl p-16 text-center">
          <p className="font-display text-2xl">No categories yet.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Start jotting from the Jot-Down tab.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {grouped.map(([cat, items]) => {
            const s = styleFor(cat);
            return (
              <Link
                key={cat}
                to="/category/$slug"
                params={{ slug: cat }}
                className="group relative block h-64 overflow-hidden rounded-4xl shadow-[0_20px_60px_-25px_rgba(120,80,200,0.35)] ring-1 ring-white/40 transition hover:-translate-y-1 hover:shadow-[var(--shadow-glow)]"
              >
                <img
                  src={s.cover}
                  alt=""
                  loading="lazy"
                  width={1024}
                  height={768}
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
                <div className="relative flex h-full flex-col justify-between p-6 text-white">
                  <div className="flex items-start justify-between">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/25 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] backdrop-blur">
                      <span className="text-base leading-none">{s.emoji}</span>
                      {items.length} {items.length === 1 ? "jot" : "jots"}
                    </span>
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-white/25 backdrop-blur transition group-hover:bg-white/40">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                  <div>
                    <div className="font-display text-3xl leading-tight drop-shadow">
                      {prettyCategory(cat)}
                    </div>
                    <div className="mt-1 text-xs text-white/80">
                      latest{" "}
                      {new Date(items[0].created_at).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

      )}
    </Shell>
  );
}
