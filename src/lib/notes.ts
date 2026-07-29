export type Note = {
  id: string;
  user_id: string;
  category: string;
  heading: string | null;
  content: string;
  created_at: string;
  updated_at: string;
};

/**
 * Parse "spanish - gracias - means thanks" into
 * { category: "spanish", heading: "gracias", content: "means thanks" }
 * If only one dash: category + content (no heading).
 * If no dash: falls into "quick" category.
 */
export function parseJot(raw: string): {
  category: string;
  heading: string | null;
  content: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) return { category: "quick", heading: null, content: "" };

  const parts = trimmed.split(/\s*[-–—]\s*/);
  if (parts.length === 1) {
    return { category: "quick", heading: null, content: parts[0] };
  }
  const category = parts[0].toLowerCase();
  if (parts.length === 2) {
    return { category, heading: null, content: parts[1] };
  }
  return {
    category,
    heading: parts[1],
    content: parts.slice(2).join(" — "),
  };
}

import spanishCover from "@/assets/cat-spanish.jpg";
import tamilCover from "@/assets/cat-tamil.jpg";
import chessCover from "@/assets/cat-chess.jpg";
import pokemonCover from "@/assets/cat-pokemon.jpg";
import pianoCover from "@/assets/cat-piano.jpg";
import reactCover from "@/assets/cat-reactjs.jpg";
import aiCover from "@/assets/cat-aiml.jpg";
import rubikCover from "@/assets/cat-rubik.jpg";
import quickCover from "@/assets/cat-quick.jpg";
import defaultCover from "@/assets/cat-default.jpg";

const CATEGORY_STYLES: Record<
  string,
  { tile: string; emoji: string; accent: string; cover: string }
> = {
  spanish:   { tile: "tile-2", emoji: "🌶️", accent: "from-orange-300 to-rose-300",     cover: spanishCover },
  tamil:     { tile: "tile-4", emoji: "🪔", accent: "from-amber-300 to-yellow-300",    cover: tamilCover },
  chess:     { tile: "tile-5", emoji: "♞",  accent: "from-violet-300 to-indigo-300",   cover: chessCover },
  pokemon:   { tile: "tile-1", emoji: "⚡", accent: "from-fuchsia-300 to-pink-300",    cover: pokemonCover },
  piano:     { tile: "tile-3", emoji: "🎹", accent: "from-teal-300 to-cyan-300",       cover: pianoCover },
  reactjs:   { tile: "tile-5", emoji: "⚛️", accent: "from-sky-300 to-indigo-300",      cover: reactCover },
  react:     { tile: "tile-5", emoji: "⚛️", accent: "from-sky-300 to-indigo-300",      cover: reactCover },
  ai:        { tile: "tile-6", emoji: "✨", accent: "from-pink-300 to-rose-300",       cover: aiCover },
  "ai-ml":   { tile: "tile-6", emoji: "🧠", accent: "from-pink-300 to-rose-300",       cover: aiCover },
  rubik:     { tile: "tile-2", emoji: "🧩", accent: "from-red-300 to-orange-300",      cover: rubikCover },
  quick:     { tile: "tile-3", emoji: "💭", accent: "from-teal-300 to-emerald-300",    cover: quickCover },
};

export function styleFor(category: string) {
  const key = category.toLowerCase().trim();
  return (
    CATEGORY_STYLES[key] ?? {
      tile: `tile-${((hash(key) % 6) + 1)}`,
      emoji: "✦",
      accent: "from-violet-300 to-pink-300",
      cover: defaultCover,
    }
  );
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function prettyCategory(c: string) {
  return c
    .split(/[-_\s]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
