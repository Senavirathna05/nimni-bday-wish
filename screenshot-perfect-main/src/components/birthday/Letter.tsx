import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useBirthdayContent } from "@/lib/birthday-content";
import { MagicField } from "./MagicField";
import { SectionHeading } from "./SectionHeading";

const SPEED = 14; // ms per character

export function Letter() {
  const { LETTER_LINES } = useBirthdayContent();
  const ref = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState(false);
  const inView = opened;
  const total = useMemo(() => LETTER_LINES.reduce((n, l) => n + l.length + 1, 0), []);
  const [count, setCount] = useState(0);
  const done = count >= total;

  useEffect(() => {
    if (!inView || done) return;
    const t = setTimeout(() => setCount((c) => Math.min(total, c + 1)), SPEED);
    return () => clearTimeout(t);
  }, [inView, count, done, total]);

  let remaining = count;
  const rendered = LETTER_LINES.map((line) => {
    const shown = line.slice(0, Math.max(0, remaining));
    const active = remaining >= 0 && remaining <= line.length;
    remaining -= line.length + 1;
    return { line, shown, active };
  });

  return (
    <section className="relative overflow-hidden bg-dream px-6 py-28 sm:py-36">
      <MagicField petals={10} stars={12} butterflies={1} seed={5} />
      <SectionHeading eyebrow="from the heart" title="A Little Letter For You ♡" />

      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.button
            key="envelope"
            type="button"
            onClick={() => setOpened(true)}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            exit={{ opacity: 0, scale: 0.9, y: -30 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ scale: 1.03, rotate: -1 }}
            className="relative mx-auto mt-20 block aspect-[3/2] w-full max-w-md cursor-pointer"
            aria-label="Open the letter"
          >
            <div className="absolute inset-0 rounded-2xl bg-gradient-rose shadow-glow-lg" />
            <div
              className="absolute inset-x-0 top-0 h-[60%] rounded-t-2xl bg-blush"
              style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-[55%] rounded-b-2xl bg-soft-pink"
              style={{ clipPath: "polygon(0 100%, 50% 0, 100% 100%)" }}
            />
            <div className="absolute left-1/2 top-[60%] flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 animate-heartbeat items-center justify-center rounded-full bg-rose-deep font-script text-3xl text-primary-foreground shadow-glow">
              N
            </div>
            <p className="absolute -bottom-12 inset-x-0 flex items-center justify-center gap-2 text-xs uppercase tracking-[0.35em] text-muted-foreground">
              <Heart className="h-3 w-3 fill-rose-deep text-rose-deep" /> tap to open your letter
            </p>
          </motion.button>
        ) : (
      <motion.div
        ref={ref}
        key="letter"
        initial={{ opacity: 0, y: 80, scale: 0.85, rotateX: 25 }}
        animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformPerspective: 1200 }}
        onClick={() => setCount(total)}
        className="relative mx-auto mt-16 max-w-2xl cursor-pointer"
        title={done ? undefined : "Tap to read it all"}
      >
        <div className="absolute -inset-3 rotate-[-1.5deg] rounded-[1.75rem] bg-soft-pink/70" />
        <div className="paper-lines relative rounded-[1.5rem] px-7 py-10 shadow-glow sm:px-14 sm:py-14">
          {/* wax seal */}
          <div className="absolute -top-7 left-1/2 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full bg-gradient-rose font-script text-2xl text-primary-foreground shadow-glow">
            N
          </div>
          <div className="min-h-[30rem] font-hand text-[1.45rem] leading-[2.35rem] text-ink sm:text-[1.6rem]">
            {rendered.map((r, i) =>
              r.line === "" ? (
                <div key={i} className="h-[1.2rem]" />
              ) : (
                <p key={i} className={i >= LETTER_LINES.length - 3 ? "text-right" : undefined}>
                  {r.shown}
                  {r.active && !done && <span className="ml-0.5 inline-block h-6 w-[2px] translate-y-1 animate-pulse bg-rose-deep" />}
                </p>
              ),
            )}
          </div>
          {!done && inView && (
            <p className="mt-6 text-center text-xs uppercase tracking-[0.3em] text-muted-foreground">tap to read it all</p>
          )}
        </div>
      </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
