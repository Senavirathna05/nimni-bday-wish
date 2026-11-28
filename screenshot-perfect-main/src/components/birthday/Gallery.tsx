import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, ChevronLeft, ChevronRight, Heart, X } from "lucide-react";
import { useBirthdayContent } from "@/lib/birthday-content";
import { MagicField } from "./MagicField";
import { SectionHeading } from "./SectionHeading";

const TILTS = [-3, 2, -1.5, 2.5, -2, 1.5];

export function Gallery() {
  const { MEMORIES } = useBirthdayContent();
  const photos = MEMORIES.map((m, i) => ({ ...m, i })).filter((m) => m.src);
  const [open, setOpen] = useState<number | null>(null);

  const close = useCallback(() => setOpen(null), []);
  const move = useCallback(
    (d: number) => setOpen((o) => (o === null ? o : (o + d + photos.length) % photos.length)),
    [photos.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, move]);

  return (
    <section id="memories" className="relative overflow-hidden bg-blush-fade px-6 py-28 sm:py-36">
      <MagicField className="memories-magic" petals={36} butterflies={9} stars={18} seed={47} />
      <div className="relative">
        <SectionHeading eyebrow="her beautiful memories" title="A Little Collection of Your Beautiful Moments" />
      </div>

      <div className="relative mx-auto mt-20 grid max-w-6xl grid-cols-1 gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        {MEMORIES.map((m, i) => {
          const photoIndex = photos.findIndex((p) => p.i === i);
          return (
            <motion.figure
              key={i}
              initial={{ opacity: 0, y: 50, rotate: 0 }}
              whileInView={{ opacity: 1, y: 0, rotate: TILTS[i % TILTS.length] ?? 0 }}
              whileHover={{ rotate: 0, y: -10, scale: 1.03 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.9, delay: (i % 3) * 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="group mx-auto w-full max-w-sm"
            >
              <button
                type="button"
                onClick={() => photoIndex >= 0 && setOpen(photoIndex)}
                className="block w-full rounded-[1.5rem] bg-card p-3 pb-5 text-left shadow-soft transition-shadow duration-500 group-hover:shadow-glow-lg"
                aria-label={m.src ? `Open photo: ${m.caption}` : m.caption}
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1.1rem] border-4 border-soft-pink/60">
                  {m.src ? (
                    <img
                      src={m.src}
                      alt={m.caption}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-dream">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full glass">
                        <Camera className="h-6 w-6 text-rose-deep" />
                      </div>
                      <p className="font-script text-2xl text-rose-deep">a beautiful moment</p>
                      <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">photo coming soon</p>
                    </div>
                  )}
                  <div className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full glass opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                    <Heart className="h-4 w-4 fill-rose-deep text-rose-deep" />
                  </div>
                </div>
                <figcaption className="mt-4 px-2 text-center font-hand text-2xl text-ink">{m.caption}</figcaption>
              </button>
            </motion.figure>
          );
        })}
      </div>

      <AnimatePresence>
        {open !== null && photos[open] && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-night/80 p-4 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          >
            <motion.figure
              key={open}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative max-h-[90svh] max-w-3xl rounded-[1.5rem] bg-card p-3 shadow-glow-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <img src={photos[open].src} alt={photos[open].caption} className="max-h-[75svh] w-auto rounded-[1.1rem] object-contain" />
              <figcaption className="py-3 text-center font-hand text-2xl text-ink">{photos[open].caption}</figcaption>
            </motion.figure>
            <button aria-label="Close" onClick={close} className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full glass-dark text-night-foreground">
              <X className="h-5 w-5" />
            </button>
            {photos.length > 1 && (
              <>
                <button aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); move(-1); }} className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full glass-dark text-night-foreground">
                  <ChevronLeft />
                </button>
                <button aria-label="Next photo" onClick={(e) => { e.stopPropagation(); move(1); }} className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full glass-dark text-night-foreground">
                  <ChevronRight />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
