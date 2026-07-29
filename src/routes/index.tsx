import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Shell } from "@/components/Shell";
import { parseJot, prettyCategory, styleFor, type Note } from "@/lib/notes";
import { Send, Sparkles, X, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow, format } from "date-fns";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Jot-Down · Jotify" },
      {
        name: "description",
        content:
          "Jot a tiny learning. It becomes a beautiful glass tile in your dashboard.",
      },
      { property: "og:title", content: "Jot-Down · Jotify" },
      {
        property: "og:description",
        content:
          "Jot a tiny learning. It becomes a beautiful glass tile in your dashboard.",
      },
    ],
  }),
  component: JotDownPage,
});

const SAMPLE: Array<{ category: string; heading: string | null; content: string }> = [
  { category: "spanish", heading: "gracias", content: "means thank you — pair with 'de nada' (you're welcome)." },
  { category: "spanish", heading: "ser vs estar", content: "ser = permanent (soy alto). estar = temporary (estoy cansado)." },
  { category: "ai-ml", heading: "supervised vs unsupervised", content: "supervised = labeled data (spam/not spam). unsupervised = find structure (k-means clusters)." },
  { category: "chess", heading: "italian opening", content: "1.e4 e5 2.Nf3 Nc6 3.Bc4 — targets the weak f7 pawn early." },
  { category: "piano", heading: "C major scale", content: "C D E F G A B — all white keys, thumb-under on F." },
  { category: "rubik", heading: "F2L intuition", content: "pair the corner + edge in the top layer, insert together — no memorization needed." },
  { category: "reactjs", heading: "useMemo", content: "cache expensive derived values across renders. Don't wrap trivial math." },
  { category: "tamil", heading: "vanakkam", content: "hello / greetings — respectful, works any time of day." },
  { category: "pokemon", heading: "type chart tip", content: "Ghost beats Psychic. Dark beats Ghost. Fairy beats Dark." },
];

function JotDownPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState<Note[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [openCat, setOpenCat] = useState<string | null>(null);
  const seededRef = useRef(false);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data, error } = await supabase
        .from("jots")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) {
        toast.error(error.message);
        setInitializing(false);
        return;
      }
      if ((data ?? []).length === 0 && !seededRef.current) {
        seededRef.current = true;
        const rows = SAMPLE.map((s) => ({ ...s, user_id: user.id }));
        const { data: inserted } = await supabase
          .from("jots")
          .insert(rows)
          .select();
        setNotes(
          (inserted ?? []).sort(
            (a, b) => +new Date(b.created_at) - +new Date(a.created_at),
          ) as Note[],
        );
      } else {
        setNotes((data ?? []) as Note[]);
      }
      setInitializing(false);
    })();
  }, [user]);

  // Group notes by category, sort groups by most recent activity, cap at 4 tiles.
  const groups = useMemo(() => {
    const map = new Map<string, Note[]>();
    for (const n of notes) {
      if (!n.category) continue; // Skip notes without category
      const k = n.category.toLowerCase();
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(n);
    }
    return Array.from(map.entries())
      .map(([cat, items]) => ({
        cat,
        items: items.sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at)),
      }))
      .sort((a, b) => +new Date(b.items[0].created_at) - +new Date(a.items[0].created_at));
  }, [notes]);

  const topGroups = groups.slice(0, 4);

  const stats = useMemo(
    () => ({ total: notes.length, categories: groups.length }),
    [notes, groups],
  );

  const openGroup = openCat ? groups.find((g) => g.cat === openCat) : null;

  useEffect(() => {
    if (!openCat) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenCat(null);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [openCat]);

  async function send() {
    if (!text.trim() || !user) return;
    const parsed = parseJot(text);
    if (!parsed.content) return;
    setSending(true);
    const { data, error } = await supabase
      .from("jots")
      .insert({ ...parsed, user_id: user.id })
      .select()
      .single();
    setSending(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setNotes((n) => [data as Note, ...n]);
    setText("");
    toast.success(`Saved to ${prettyCategory(parsed.category)} ✨`);
  }

  if (loading || !user) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="glass rounded-full px-6 py-3 text-sm text-muted-foreground">
          Loading your notebook…
        </div>
      </div>
    );
  }

  return (
    <Shell>
      {/* Hero */}
      <section className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs text-muted-foreground">
            <Sparkles className="h-3 w-3" /> Your daily jot-down
          </span>
          <h1 className="mt-3 max-w-2xl font-display text-5xl leading-[1.05] sm:text-6xl">
            <span className="gradient-text">Every tiny thought,</span>
            <br />
            a little sparkle.
          </h1>
          <p className="mt-3 max-w-lg text-muted-foreground">
            Type <span className="font-semibold text-foreground">category - heading - content</span>{" "}
            in the bar below. Each category becomes a living tile.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="glass rounded-3xl px-5 py-4">
            <div className="font-display text-3xl gradient-text">{stats.total}</div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              jots
            </div>
          </div>
          <div className="glass rounded-3xl px-5 py-4">
            <div className="font-display text-3xl gradient-text">
              {stats.categories}
            </div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              categories
            </div>
          </div>
        </div>
      </section>

      {/* Category tiles — max 4, medium size */}
      {initializing ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass h-72 animate-pulse rounded-4xl" />
          ))}
        </div>
      ) : topGroups.length === 0 ? (
        <div className="glass grid place-items-center rounded-4xl p-16 text-center">
          <p className="font-display text-2xl">Your notebook is fresh.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Type below to add your first jot.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {topGroups.map(({ cat, items }) => {
              const s = styleFor(cat);
              const latest = items[0];
              return (
                <button
                  key={cat}
                  onClick={() => setOpenCat(cat)}
                  className="group relative overflow-hidden rounded-4xl text-left shadow-[0_20px_60px_-25px_rgba(120,80,200,0.35)] ring-1 ring-white/40 transition hover:-translate-y-1 hover:shadow-[var(--shadow-glow)]"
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
                  <div className="relative flex h-72 flex-col justify-between p-6 text-white">
                    <div className="flex items-start justify-between">
                      <span className="glass inline-flex items-center gap-2 rounded-full bg-white/25 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur">
                        <span className="text-base leading-none">{s.emoji}</span>
                        {prettyCategory(cat)}
                      </span>
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-white/25 backdrop-blur transition group-hover:bg-white/40">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                    <div>
                      <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-white/70">
                        latest · {formatDistanceToNow(new Date(latest.created_at), { addSuffix: true })}
                      </div>
                      <div className="font-display text-2xl leading-tight drop-shadow">
                        {latest.heading ?? latest.content.slice(0, 60)}
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm text-white/85">
                        {latest.content}
                      </p>
                      <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs backdrop-blur">
                        {items.length} {items.length === 1 ? "jot" : "jots"} · tap to open
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {groups.length > 4 && (
            <div className="mt-6 flex justify-center">
              <Link
                to="/categories"
                className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-foreground hover:shadow-[var(--shadow-glow)]"
              >
                See all {groups.length} categories
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </>
      )}

      {/* Expanded modal — 3/4 of window, shows all jots for the tapped category */}
      {openGroup && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={() => setOpenCat(null)}
        >
          <div
            className="relative flex h-[85vh] w-full max-w-6xl overflow-hidden rounded-[2.5rem] bg-white shadow-2xl ring-1 ring-white/60 sm:h-[80vh] sm:w-[80vw]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* left cover */}
            <div className="relative hidden w-2/5 md:block">
              <img
                src={styleFor(openGroup.cat).cover}
                alt=""
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                <span className="glass inline-flex items-center gap-2 rounded-full bg-white/25 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] backdrop-blur">
                  <span className="text-base leading-none">{styleFor(openGroup.cat).emoji}</span>
                  Category
                </span>
                <h2 className="mt-3 font-display text-5xl leading-none drop-shadow">
                  {prettyCategory(openGroup.cat)}
                </h2>
                <p className="mt-2 text-sm text-white/85">
                  {openGroup.items.length} {openGroup.items.length === 1 ? "jot" : "jots"} collected
                </p>
              </div>
            </div>

            {/* right: list of jots */}
            <div className="flex flex-1 flex-col">
              <div className="flex items-center justify-between border-b border-black/5 px-6 py-4 md:hidden">
                <div className="font-display text-2xl">{prettyCategory(openGroup.cat)}</div>
                <button
                  onClick={() => setOpenCat(null)}
                  className="grid h-9 w-9 place-items-center rounded-full bg-black/5 hover:bg-black/10"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={() => setOpenCat(null)}
                className="absolute right-5 top-5 z-10 hidden h-10 w-10 place-items-center rounded-full bg-white/80 shadow-md backdrop-blur hover:bg-white md:grid"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex-1 space-y-4 overflow-y-auto p-6 sm:p-8">
                {openGroup.items.map((n) => (
                  <article
                    key={n.id}
                    className="rounded-3xl border border-black/5 bg-gradient-to-br from-white to-[color:var(--muted)]/40 p-5 shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-xl">
                        {n.heading ?? "Note"}
                      </h3>
                      <span className="text-[11px] text-muted-foreground">
                        {format(new Date(n.created_at), "MMM d · h:mm a")}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-foreground/85">
                      {n.content}
                    </p>
                  </article>
                ))}
              </div>

              <div className="border-t border-black/5 px-6 py-4 text-right">
                <Link
                  to="/category/$slug"
                  params={{ slug: openGroup.cat }}
                  className="inline-flex items-center gap-2 rounded-full bg-[image:var(--gradient-primary)] px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-[var(--shadow-glow)]"
                >
                  Open day-by-day view
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Composer */}
      <div className="fixed inset-x-0 bottom-0 z-30 px-4 pb-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="mx-auto flex max-w-3xl items-center gap-2 glass rounded-full p-2 shadow-[var(--shadow-glow)]"
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="spanish - gracias - means thank you"
            className="flex-1 rounded-full bg-transparent px-5 py-3 text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            disabled={sending || !text.trim()}
            className="grid h-11 w-11 place-items-center rounded-full bg-[image:var(--gradient-primary)] text-primary-foreground shadow-[var(--shadow-glow)] transition hover:opacity-90 disabled:opacity-50"
            aria-label="Save jot"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </Shell>
  );
}
