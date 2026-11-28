import { useMemo } from "react";
import { motion } from "framer-motion";

const TONES = ["bg-rose", "bg-blush", "bg-soft-pink", "bg-pearl", "bg-gold", "bg-rose-deep"];

export function Confetti({ burst }: { burst: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => ({
        id: `${burst}-${i}`,
        x: (Math.random() - 0.5) * 900,
        y: -(200 + Math.random() * 400),
        fall: 500 + Math.random() * 500,
        rot: Math.random() * 720 - 360,
        w: 6 + Math.random() * 8,
        h: 8 + Math.random() * 12,
        tone: TONES[i % TONES.length],
        round: Math.random() > 0.6,
        delay: Math.random() * 0.25,
      })),
    [burst],
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-visible">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className={`absolute ${p.tone} ${p.round ? "rounded-full" : "rounded-[2px]"}`}
          style={{ width: p.w, height: p.round ? p.w : p.h }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.4 }}
          animate={{ x: [0, p.x * 0.7, p.x], y: [0, p.y, p.y + p.fall], opacity: [1, 1, 0], rotate: p.rot, scale: 1 }}
          transition={{ duration: 3.4, delay: p.delay, ease: [0.15, 0.6, 0.4, 1], times: [0, 0.35, 1] }}
        />
      ))}
    </div>
  );
}
