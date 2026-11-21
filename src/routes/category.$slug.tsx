import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Shell } from "@/components/Shell";
import { prettyCategory, styleFor, type Note } from "@/lib/notes";
import { ArrowLeft } from "lucide-react";
import { format, isToday, isYesterday } from "date-fns";

export const Route = createFileRoute("/category/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `${prettyCategory(params.slug)} · Jotify` },
      {
        name: "description",
        content: `Every ${prettyCategory(params.slug)} jot, grouped by day.`,
      },
      { property: "og:title", content: `${prettyCategory(params.slug)} · Jotify` },
      {
        property: "og:description",
        content: `Every ${prettyCategory(params.slug)} jot, grouped by day.`,
      },
    ],
  }),
  component: CategoryDetail,
});

function dayLabel(d: Date) {
  if (isToday(d)) return "Today";
  if (isYesterday(d)) return "Yesterday";
  return format(d, "EEEE, MMM d");
}

function CategoryDetail() {
  const { slug } = Route.useParams();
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
      .eq("category", slug)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setNotes((data ?? []) as Note[]);
        setBusy(false);
      });
  }, [user, slug]);

  const grouped = useMemo(() => {
    const map = new Map<string, Note[]>();
    for (const n of notes) {
      const key = format(new Date(n.created_at), "yyyy-MM-dd");
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(n);
    }
    return Array.from(map.entries());
  }, [notes]);

  const s = styleFor(slug);

  if (loading || !user)
    return (
      <div className="grid min-h-[100dvh] place-items-center px-4">
        <div className="glass rounded-full px-6 py-3 text-sm text-muted-foreground">Loading…</div>
      </div>
    );

  return (
    <Shell>
      <Link
        to="/categories"
        className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All categories
      </Link>

      <section
        className={`glass-tile ${s.tile} mt-4 flex flex-col items-start gap-4 rounded-4xl p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-8`}
      >
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-3xl bg-white/70 text-4xl shadow-sm sm:h-20 sm:w-20 sm:text-5xl">
          {s.emoji}
        </span>
        <div className="min-w-0">
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Category
          </div>
          <h1 className="break-words font-display text-3xl sm:text-4xl md:text-5xl">
            {prettyCategory(slug)}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {notes.length} {notes.length === 1 ? "jot" : "jots"} in this world.
          </p>
        </div>
      </section>

      {busy ? (
        <div className="mt-10 space-y-4">
          <div className="glass h-24 animate-pulse rounded-3xl" />
          <div className="glass h-24 animate-pulse rounded-3xl" />
        </div>
      ) : grouped.length === 0 ? (
        <div className="glass mt-10 rounded-4xl p-10 text-center sm:p-16">
          <p className="font-display text-2xl">Nothing here yet.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Go to Jot-Down and type{" "}
            <span className="font-semibold text-foreground">{slug} - heading - note</span>.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-8 sm:mt-10 sm:space-y-10">
          {grouped.map(([day, items]) => (
            <div key={day}>
              <div className="mb-4 flex items-center gap-3">
                <div className="glass shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground sm:px-4">
                  {dayLabel(new Date(day))}
                </div>
                <div className="h-px flex-1 bg-border" />
                <div className="shrink-0 text-xs text-muted-foreground">
                  {items.length} {items.length === 1 ? "entry" : "entries"}
                </div>
              </div>

              <div className="space-y-3">
                {items.map((n) => (
                  <article
                    key={n.id}
                    className="glass rounded-3xl p-4 transition hover:shadow-[var(--shadow-glow)] sm:p-5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h3 className="font-display text-lg text-foreground sm:text-xl">
                        {n.heading ?? "Note"}
                      </h3>
                      <span className="text-[11px] text-muted-foreground">
                        {format(new Date(n.created_at), "h:mm a")}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-foreground/85">{n.content}</p>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </Shell>
  );
}
