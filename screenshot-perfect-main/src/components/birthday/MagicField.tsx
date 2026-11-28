import { useMemo } from "react";
import { cn } from "@/lib/utils";

function seeded(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Props = {
  petals?: number;
  stars?: number;
  butterflies?: number;
  hearts?: number;
  seed?: number;
  className?: string;
};

export function MagicField({ petals = 12, stars = 20, butterflies = 2, hearts = 0, seed = 7, className }: Props) {
  const items = useMemo(() => {
    // Reduce particle count on mobile screens automatically
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const pCount = isMobile ? Math.ceil(petals * 0.6) : petals;
    const sCount = isMobile ? Math.ceil(stars * 0.5) : stars;
    const bCount = isMobile ? Math.min(1, butterflies) : butterflies;
    const hCount = isMobile ? Math.ceil(hearts * 0.6) : hearts;

    const r = seeded(seed);
    return {
      petals: Array.from({ length: pCount }, () => ({
        left: r() * 100,
        size: 12 + r() * 18,
        dur: 11 + r() * 12,
        delay: -r() * 20,
        drift: (r() - 0.5) * 220,
        tone: r() > 0.35 ? "fill-blush" : r() > 0.5 ? "fill-pearl" : "fill-rose",
      })),
      stars: Array.from({ length: sCount }, () => ({
        left: r() * 100,
        top: r() * 100,
        size: 1.5 + r() * 3,
        dur: 2 + r() * 4,
        delay: -r() * 5,
      })),
      butterflies: Array.from({ length: bCount }, () => ({
        left: r() * 60,
        top: 15 + r() * 60,
        size: 26 + r() * 22,
        dur: 18 + r() * 14,
        delay: -r() * 20,
      })),
      hearts: Array.from({ length: hCount }, () => ({
        left: r() * 100,
        size: 10 + r() * 16,
        dur: 9 + r() * 10,
        delay: -r() * 15,
        drift: (r() - 0.5) * 120,
      })),
    };
  }, [petals, stars, butterflies, hearts, seed]);

  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {items.stars.map((s, i) => (
        <span
          key={`s${i}`}
          className="star"
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDuration: `${s.dur}s`, animationDelay: `${s.delay}s` }}
        />
      ))}
      {items.hearts.map((h, i) => (
        <span
          key={`h${i}`}
          className="float-heart"
          style={{ left: `${h.left}%`, animationDuration: `${h.dur}s`, animationDelay: `${h.delay}s`, ["--drift" as string]: `${h.drift}px` }}
        >
          <svg width={h.size} height={h.size} viewBox="0 0 24 24" className="fill-rose opacity-80">
            <path d="M12 21s-7.5-4.6-9.7-9.3C.6 8 2.9 4 6.7 4c2.1 0 3.6 1.1 5.3 3 1.7-1.9 3.2-3 5.3-3 3.8 0 6.1 4 4.4 7.7C19.5 16.4 12 21 12 21z" />
          </svg>
        </span>
      ))}
      {items.petals.map((p, i) => (
        <span
          key={`p${i}`}
          className="petal"
          style={{ left: `${p.left}%`, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s`, ["--drift" as string]: `${p.drift}px` }}
        >
          <svg width={p.size} height={p.size} viewBox="0 0 30 30" className={cn(p.tone, "drop-shadow-sm opacity-90")}>
            <path d="M15 2C22 7 27 14 22 23c-2.6 4.6-11.4 4.6-14 0C3 14 8 7 15 2z" />
          </svg>
        </span>
      ))}
      {items.butterflies.map((b, i) => (
        <span
          key={`b${i}`}
          className="butterfly"
          style={{ left: `${b.left}%`, top: `${b.top}%`, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s` }}
        >
          <Butterfly size={b.size} />
        </span>
      ))}
    </div>
  );
}

export function Butterfly({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn("drop-shadow-md", className)}>
      <g className="wing-l" style={{ transformOrigin: "20px 20px" }}>
        <path d="M20 20C14 8 4 6 3 13s6 9 17 7z" className="fill-pearl" opacity="0.95" />
        <path d="M20 20c-9 1-14 6-11 11s9 0 11-11z" className="fill-soft-pink" opacity="0.95" />
      </g>
      <g className="wing-r" style={{ transformOrigin: "20px 20px" }}>
        <path d="M20 20c6-12 16-14 17-7s-6 9-17 7z" className="fill-pearl" opacity="0.95" />
        <path d="M20 20c9 1 14 6 11 11s-9 0-11-11z" className="fill-soft-pink" opacity="0.95" />
      </g>
      <rect x="19.2" y="13" width="1.6" height="15" rx="0.8" className="fill-rose-deep" />
    </svg>
  );
}

export function Flower({ size = 80, className }: { size?: number; className?: string }) {
  const petals = Array.from({ length: 8 });
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className}>
      {petals.map((_, i) => (
        <ellipse key={i} cx="50" cy="26" rx="14" ry="24" transform={`rotate(${i * 45} 50 50)`} className={i % 2 ? "fill-blush" : "fill-soft-pink"} opacity="0.92" />
      ))}
      {petals.map((_, i) => (
        <ellipse key={`i${i}`} cx="50" cy="35" rx="8" ry="15" transform={`rotate(${i * 45 + 22.5} 50 50)`} className="fill-pearl" opacity="0.85" />
      ))}
      <circle cx="50" cy="50" r="9" className="fill-gold" />
    </svg>
  );
}
