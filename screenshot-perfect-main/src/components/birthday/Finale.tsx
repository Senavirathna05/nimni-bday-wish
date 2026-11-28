import { useEffect, useRef, useState } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { Heart, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import roseGarden from "@/assets/rose-garden.jpg.asset.json";
import { useBirthdayContent } from "@/lib/birthday-content";
import { MagicField } from "./MagicField";

export function Finale({ onReplay, onSecret }: { onReplay: () => void; onSecret: () => void }) {
  const { FINALE_LINES } = useBirthdayContent();
  const ref = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const inView = useInView(textRef, { once: true, margin: "-25%" });
  const [shown, setShown] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.2, 1]);

  useEffect(() => {
    if (!inView || shown > FINALE_LINES.length) return;
    const t = setTimeout(() => setShown((s) => s + 1), shown === 0 ? 400 : 3200);
    return () => clearTimeout(t);
  }, [inView, shown]);

  return (
    <section ref={ref} className="relative flex min-h-[110svh] items-center justify-center overflow-hidden px-6 py-32">
      <motion.img
        src={roseGarden.url}
        alt=""
        loading="lazy"
        width={1920}
        height={1088}
        style={{ scale: bgScale }}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-night-veil" />
      <MagicField petals={30} stars={60} butterflies={3} seed={99} />

      <div ref={textRef} className="relative z-10 mx-auto max-w-3xl text-center">
        <div className="space-y-8">
          {FINALE_LINES.map((line, i) => {
            const last = i === FINALE_LINES.length - 1;
            return (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 24, filter: "blur(12px)" }}
                animate={shown > i ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
                transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
                className={
                  last
                    ? "font-script text-5xl leading-tight text-night-foreground text-glow sm:text-7xl"
                    : "font-display text-2xl italic leading-snug text-night-foreground text-glow sm:text-4xl"
                }
              >
                {line}
              </motion.p>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={shown > FINALE_LINES.length ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 2 }}
          className="mt-16"
        >
          <div className="mx-auto mb-6 flex items-center justify-center gap-3">
            <span className="h-px w-16 bg-soft-pink/70" />
            <Heart className="h-5 w-5 animate-heartbeat fill-soft-pink text-soft-pink" />
            <span className="h-px w-16 bg-soft-pink/70" />
          </div>
          <p className="font-display text-xl text-soft-pink sm:text-2xl">
            May your life always be as beautiful as your smile.
          </p>
          <div className="mt-10">
            <button
              type="button"
              onClick={onSecret}
              aria-label="A Little Note From My Heart — tap to open"
              className="group mx-auto flex flex-col items-center gap-3 rounded-3xl px-4 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-pink"
            >
              <span className="relative flex h-16 w-16 items-center justify-center">
                <span className="absolute inset-0 rounded-full bg-soft-pink/30 blur-xl transition-opacity group-hover:opacity-100" />
                <Heart className="relative h-12 w-12 animate-heartbeat fill-soft-pink text-soft-pink drop-shadow-[0_0_14px_var(--color-soft-pink)]" />
              </span>
              <span className="font-display text-xl italic text-night-foreground text-glow sm:text-2xl">A Little Note From My Heart</span>
              <span className="font-display text-sm text-night-foreground/80 sm:text-base">There's something I'd like you to read...</span>
              <span className="font-script text-2xl text-soft-pink transition-transform group-hover:scale-105">Tap here ♡</span>
            </button>
          </div>
          <Button variant="glass" size="sm" onClick={onReplay} className="mt-8 px-5">
            <RotateCcw /> Relive the surprise
          </Button>
          <p className="mt-10 text-[10px] uppercase tracking-[0.4em] text-night-foreground/70">
            made with all my heart · for Nimni · 29.11
          </p>
        </motion.div>
      </div>
    </section>
  );
}
