import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Flower, MagicField } from "./MagicField";

const SCENES = [
  { text: "Today is not just another day…", cls: "text-4xl sm:text-6xl italic font-display", hold: 8000 },
  { text: "Today, the world celebrates someone truly special.", cls: "text-4xl sm:text-6xl font-display", hold: 9000 },
  { text: "Happy 21st Birthday, Nimni! ♡", cls: "text-6xl sm:text-8xl font-script text-gradient-rose", hold: 10000 },
];

const FLOWERS = [
  { left: "6%", top: "12%", size: 110, delay: 0 },
  { left: "82%", top: "8%", size: 90, delay: 0.6 },
  { left: "10%", top: "72%", size: 80, delay: 1.2 },
  { left: "78%", top: "70%", size: 120, delay: 0.3 },
  { left: "46%", top: "84%", size: 60, delay: 0.9 },
];

export function Intro({ onDone }: { onDone: () => void }) {
  const [scene, setScene] = useState(0);
  const currentScene = SCENES[scene] ?? SCENES[0];

  useEffect(() => {
    const t = setTimeout(() => {
      if (scene < SCENES.length - 1) setScene((s) => s + 1);
      else onDone();
    }, currentScene?.hold ?? 3600);
    return () => clearTimeout(t);
  }, [scene, onDone, currentScene]);

  return (
    <motion.section
      key="intro"
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-dream px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, filter: "blur(12px)" }}
      transition={{ duration: 1.2 }}
    >
      <MagicField petals={28} stars={50} butterflies={5} seed={21} />

      {FLOWERS.map((f, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: f.left, top: f.top, perspective: 600 }}
          initial={{ opacity: 0, scale: 0.3 }}
          animate={{ opacity: 0.9, scale: 1 }}
          transition={{ delay: f.delay, duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            animate={{ rotateY: [0, 360], rotateX: [18, -18, 18], y: [0, -12, 0] }}
            transition={{ duration: 9 + i * 2, repeat: Infinity, ease: "linear" }}
            className="preserve-3d drop-shadow-[0_12px_30px_var(--rose)]"
          >
            <Flower size={f.size} />
          </motion.div>
        </motion.div>
      ))}

      <div className="relative z-10 max-w-4xl text-center">
        <AnimatePresence mode="wait">
          <motion.h1
            key={scene}
            initial={{ opacity: 0, y: 24, filter: "blur(14px)", letterSpacing: "0.08em" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)", letterSpacing: "0em" }}
            exit={{ opacity: 0, y: -18, filter: "blur(10px)" }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            className={`${currentScene?.cls} leading-tight text-foreground text-glow`}
          >
            {currentScene?.text}
          </motion.h1>
        </AnimatePresence>
        <div className="mt-10 flex justify-center gap-2">
          {SCENES.map((_, i) => (
            <span key={i} className={`h-1.5 rounded-full transition-all duration-700 ${i === scene ? "w-10 bg-rose-deep" : "w-3 bg-rose/50"}`} />
          ))}
        </div>
      </div>

      <Button variant="glass" size="sm" onClick={onDone} className="absolute bottom-8 left-6 z-10 px-4">
        Skip <ChevronRight />
      </Button>
    </motion.section>
  );
}
