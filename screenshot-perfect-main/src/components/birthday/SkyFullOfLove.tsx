import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Heart, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBirthdayContent } from "@/lib/birthday-content";
import { discoverLoveStar, loveConstellationComplete, LOVE_HEART_PATH, LOVE_STAR_POSITIONS } from "@/lib/sky-love";

const LoveSky3D = lazy(() => import("./LoveSky3D"));
class SkyBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override render() { return this.state.failed ? <div className="sky-moon-fallback" aria-label="Glowing crescent moon">☾</div> : this.props.children; }
}

export function SkyFullOfLove() {
  const { SKY_MESSAGES, SKY_FINAL } = useBirthdayContent();
  const section = useRef<HTMLElement>(null);
  const visible = useInView(section, { margin: "200px" });
  const reducedMotion = Boolean(useReducedMotion());
  const [discovered, setDiscovered] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [finalVisible, setFinalVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const complete = loveConstellationComplete(discovered);
  const onReady = useCallback(() => setReady(true), []);
  useEffect(() => {
    if (!complete) return;
    const timer = setTimeout(() => { setSelected(null); setFinalVisible(true); }, reducedMotion ? 300 : 5500);
    return () => clearTimeout(timer);
  }, [complete, reducedMotion]);
  const pick = (index: number) => { setSelected(index); setDiscovered(previous => discoverLoveStar(previous, index)); };

  return <section ref={section} id="sky-full-of-love" className="love-universe relative isolate overflow-hidden px-5 py-20 sm:py-24" data-sky-state={finalVisible ? "complete" : complete ? "connecting" : "discovering"}>
    <div className="love-sky-backdrop absolute inset-0" aria-hidden="true" data-scene-ready={ready ? "true" : undefined}>{visible && <SkyBoundary><Suspense fallback={<div className="sky-moon-fallback">☾</div>}><LoveSky3D reducedMotion={reducedMotion} complete={complete} onReady={onReady} /></Suspense></SkyBoundary>}</div>
    <div className="sky-dust absolute inset-0" aria-hidden="true" />
    <header className="relative z-10 mx-auto max-w-3xl text-center">
      <p className="font-script text-3xl text-rose-deep sm:text-4xl">a little universe, just for you ♡</p>
      <h2 className="mt-3 font-display text-5xl leading-tight text-ink sm:text-7xl">A Sky Full of Love</h2>
      <p className="mt-5 font-display text-xl italic text-muted-foreground sm:text-2xl">Some lights are simply unforgettable.</p>
    </header>

    <div className="love-constellation relative z-10 mx-auto mt-5" aria-label="Five affectionate stars">
      <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        <path className="sky-background-thread" d="M2 18 L9 14 L16 20 L25 11 M76 78 L87 70 L97 75 M2 82 L9 75 L16 80" />
        {complete && <motion.path className="love-heart-path" d={LOVE_HEART_PATH} fill="none" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: reducedMotion ? 0 : 3.5, ease: "easeInOut" }} />}
      </svg>
      {LOVE_STAR_POSITIONS.map((position, index) => <motion.div key={index} className="love-star-position absolute" style={{ left: `${position.x}%`, top: `${position.y}%` }} animate={reducedMotion ? {} : { y: [0, -4, 0] }} transition={{ duration: 4 + index * 0.4, repeat: Infinity, ease: "easeInOut" }}>
        <Button variant="ghost" size="icon" aria-label={`Discover star ${index + 1}`} aria-pressed={discovered.includes(index)} onClick={() => pick(index)} title={`Star ${index + 1}`} className={`love-star-button ${discovered.includes(index) ? "love-star-discovered" : ""}`}><Star className="love-star-icon" /></Button>
        <span className="love-star-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
      </motion.div>)}
      {finalVisible && <motion.div initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: reducedMotion ? 0 : 1.4 }} className="love-heart-center absolute left-1/2 top-1/2"><Heart className="h-9 w-9 fill-soft-pink text-rose-deep" /></motion.div>}
    </div>

    <div className="relative z-20 mx-auto max-w-2xl text-center">
      <div className="mb-6 flex items-center justify-center gap-3" aria-label={`${discovered.length} of 5 stars discovered`}>{LOVE_STAR_POSITIONS.map((_, index) => <Star key={index} className={`h-3 w-3 ${discovered.includes(index) ? "fill-rose-deep text-rose-deep" : "text-rose/60"}`} />)}</div>
      <div className="love-message-space">
        <AnimatePresence mode="wait">
          {finalVisible && selected === null ? <motion.div key="final" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : 1.5 }} role="status"><p className="whitespace-pre-line font-display text-2xl italic leading-relaxed text-ink sm:text-3xl">{SKY_FINAL}</p></motion.div> : selected !== null ? <motion.div key={selected} initial={{ opacity: 0, y: 16, filter: "blur(5px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -8 }} transition={{ duration: reducedMotion ? 0 : 0.5 }} className="relative" role="status"><p className="font-hand text-3xl leading-snug text-ink sm:text-4xl">{SKY_MESSAGES[selected]}</p><Button variant="ghost" size="icon" onClick={() => setSelected(null)} aria-label="Close star message" className="mt-4 text-rose-deep"><X /></Button></motion.div> : <motion.p key="quiet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-script text-3xl text-rose-deep">Five little lights. One beautiful you. ♡</motion.p>}
        </AnimatePresence>
      </div>
    </div>
  </section>;
}