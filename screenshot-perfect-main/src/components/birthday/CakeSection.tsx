import { lazy, Suspense, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { Flame, RotateCcw, Wind } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Confetti } from "./Confetti";
import { MagicField } from "./MagicField";
import { SectionHeading } from "./SectionHeading";

const Cake3D = lazy(() => import("./Cake3D"));

export function CakeSection() {
  const [blown, setBlown] = useState(false);
  const [burst, setBurst] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { margin: "200px" });

  const blow = () => {
    setBlown(true);
    setTimeout(() => setBurst((b) => b + 1), 1300);
  };
  const relight = () => {
    setBlown(false);
  };

  return (
    <section ref={sectionRef} className="relative overflow-hidden bg-dream px-6 py-28 sm:py-36">
      <MagicField petals={12} stars={18} hearts={8} butterflies={0} seed={29} />
      <motion.div
        className="pointer-events-none absolute inset-0 bg-gold/20"
        animate={{ opacity: blown ? [0, 0.9, 0.3] : 0 }}
        transition={{ duration: 2.2, delay: 1 }}
      />
      <SectionHeading eyebrow="21 candles, just for you" title="Make a Wish, Birthday Girl!" />

      <div className="relative mx-auto mt-6 h-[420px] max-w-3xl sm:h-[520px]">
        <div className="absolute inset-x-10 bottom-10 top-20 rounded-full bg-rose/30 blur-3xl" />
        {inView && (
          <Suspense
            fallback={
              <div className="flex h-full items-center justify-center">
                <Flame className="h-10 w-10 animate-pulse text-rose-deep" />
              </div>
            }
          >
            <Cake3D blown={blown} />
          </Suspense>
        )}
        {burst > 0 && <Confetti key={burst} burst={burst} />}
      </div>
      <p className="text-center text-xs uppercase tracking-[0.3em] text-muted-foreground">drag to spin the cake</p>

      <div className="relative mt-8 flex min-h-[9rem] flex-col items-center gap-6 text-center">
        <AnimatePresence mode="wait">
          {!blown ? (
            <motion.div key="blow" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <p className="mb-6 font-light text-muted-foreground">Close your eyes, make a wish… then blow!</p>
              <Button variant="dream" size="xl" onClick={blow}>
                <Wind /> Blow Your Candles ♡
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="wish"
              initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 1.2, delay: 1.6 }}
              className="max-w-2xl"
            >
              <p className="font-script text-4xl leading-tight text-gradient-rose sm:text-6xl">
                May every little wish in your heart come true. ♡
              </p>
              <Button variant="glass" size="sm" onClick={relight} className="mt-8 px-5">
                <RotateCcw /> Light the candles again
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
