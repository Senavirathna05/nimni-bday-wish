import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import portrait from "@/assets/nimni-portrait-2026.jpg.asset.json";
import { MagicField } from "./MagicField";
import pinkBg from "@/assets/pink-roses-background.png.asset.json";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -60]);

  return (
    <section ref={ref} className="relative flex min-h-[100svh] items-center overflow-hidden bg-dream pt-16 pb-24">
      <img src={pinkBg.url} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-background/25" />
      <MagicField petals={16} stars={25} butterflies={2} hearts={14} seed={3} />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-6 lg:grid-cols-[1.1fr_0.9fr]">
        <motion.div style={{ y: textY }} className="text-center lg:text-left">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="text-xs font-medium uppercase tracking-[0.45em] text-muted-foreground"
          >
            29 · November · Her Special Day
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1.4, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 text-5xl font-medium leading-[0.98] text-foreground sm:text-7xl"
          >
            Happy 21st Birthday,
            <span className="mt-3 block font-script text-6xl font-normal text-gradient-rose sm:text-8xl">
              My Sudu Bimmala!
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 1.1 }}
            className="mx-auto mt-7 max-w-md text-lg font-light leading-relaxed text-muted-foreground lg:mx-0"
          >
            To the girl who deserves all the happiness, love and beautiful moments in this world.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1.5 }} className="mt-10">
            <Button variant="dream" size="xl" onClick={() => document.getElementById("memories")?.scrollIntoView({ behavior: "smooth" })}>
              Begin Your Little Surprise ♡
            </Button>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.6, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-sm lg:max-w-md"
        >
          <div className="absolute -inset-10 rounded-full bg-rose/40 blur-3xl" />
          <Heart className="absolute -top-6 right-6 z-20 h-10 w-10 animate-float-slow text-rose-deep/70" />
          <Heart className="absolute -top-2 right-0 z-20 h-6 w-6 animate-float-slow text-rose" />
          <div className="relative -rotate-2 overflow-hidden rounded-[2rem] shadow-frame">
            <motion.img
              style={{ y: imgY, scale: 1.15 }}
              src={portrait.url}
              alt="Nimni looking out of a train window"
              className="aspect-[4/5] w-full object-cover object-[50%_25%]"
            />
          </div>
          <div className="glass absolute -bottom-16 -left-4 z-20 w-[85%] rounded-2xl px-5 py-4 text-center sm:-left-12">
            <Heart className="mx-auto -mt-8 mb-1 h-6 w-6 fill-rose-deep text-rose-deep" />
            <p className="font-script text-3xl text-rose-deep">My Dear Love,</p>
            <p className="mt-2 text-xs leading-relaxed text-foreground/80">
              You make my life brighter, my heart happier, and my world more beautiful.
            </p>
            <p className="mt-2 font-script text-2xl text-rose-deep">Happy Birthday, Sudu Bimmala!</p>
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">with all my love ♡</p>
          </div>
        </motion.div>
      </div>
      <ArrowDown className="absolute bottom-8 left-1/2 h-5 w-5 -translate-x-1/2 animate-bounce text-rose-deep/70" />
    </section>
  );
}
