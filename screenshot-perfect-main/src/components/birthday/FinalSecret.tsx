import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Heart, Lock, Sparkles } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { checkFinalSecret } from "@/lib/gate.functions";
import { MagicField } from "./MagicField";
import roseGarden from "@/assets/rose-garden.jpg.asset.json";

const ERRORS = [
  "Oops! That's not it, cutie ♡ Try again?",
  "Hmm… the secret is still shy ✿ One more try?",
  "Almost! Try once more, Sudu Bimmala ♡",
];

export function FinalSecret({ onBack }: { onBack: () => void }) {
  const check = useServerFn(checkFinalSecret);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [busy, setBusy] = useState(false);
  const [letter, setLetter] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await check({ data: { password: value } });
      if (res.ok && res.letter) setLetter(res.letter);
      else {
        setError(ERRORS[tries % ERRORS.length] ?? null);
        setTries((t) => t + 1);
        setValue("");
      }
    } catch {
      setError("The magic got a little tangled… please try again ♡");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-4 sm:px-5 py-24">
      <img src={roseGarden.url} alt="" loading="lazy" width={1920} height={1088} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-night-veil" />
      <MagicField petals={24} stars={50} butterflies={3} seed={42} />
      <Button variant="glass" size="sm" onClick={onBack} className="absolute left-4 top-4 z-20 px-4">
        <ArrowLeft /> Back to Birthday Wishes
      </Button>
      <AnimatePresence mode="wait">
        {!letter ? (
          <motion.div
            key="lock"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            exit={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
            transition={{ duration: 1 }}
            className="glass relative w-full max-w-md rounded-[2rem] px-7 py-10 text-center shadow-glow sm:px-10"
          >
            <motion.div
              key={error ?? "idle"}
              animate={error ? { x: [0, -8, 8, -6, 6, 0] } : { y: [0, -5, 0] }}
              transition={error ? { duration: 0.5 } : { duration: 3, repeat: Infinity }}
              className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-rose text-primary-foreground shadow-glow"
            >
              <Lock className="h-7 w-7" />
            </motion.div>
            <h2 className="font-script text-4xl leading-tight text-rose-deep sm:text-5xl">A Little Secret, Just For You ♡</h2>
            <p className="mx-auto mt-4 max-w-xs font-light text-muted-foreground">There's something from my heart waiting for you...</p>
            <form onSubmit={onSubmit} className="mt-8 space-y-4">
              <label htmlFor="final-secret" className="sr-only">Password</label>
              <input
                id="final-secret"
                type="password"
                autoComplete="off"
                placeholder="Enter the password"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="h-14 w-full rounded-full border border-border bg-card/80 px-5 text-center text-lg tracking-[0.3em] text-foreground outline-none transition placeholder:tracking-normal placeholder:text-muted-foreground/70 focus:border-rose focus:ring-4 focus:ring-ring/30"
              />
              <Button type="submit" variant="dream" size="xl" className="w-full" disabled={busy || !value}>
                {busy ? <Sparkles className="animate-spin" /> : null}
                Unlock My Little Surprise ♡
              </Button>
            </form>
            <div className="min-h-[2.5rem] pt-4" aria-live="polite">
              {error && <p className="font-hand text-xl text-rose-deep">{error}</p>}
            </div>
          </motion.div>
        ) : (
          <motion.article
            key="letter"
            initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
            className="final-letter-card relative w-full max-w-2xl rounded-[1.75rem] px-5 py-10 sm:px-12 sm:py-14"
          >
            <Heart className="mx-auto mb-6 h-8 w-8 animate-heartbeat fill-rose-deep text-rose-deep" />
            <div className="space-y-5 font-[family-name:var(--font-sinhala)] text-[1.02rem] leading-[2.05] text-foreground sm:text-lg">
              {letter.split("\n\n").map((para, i) => (
                <motion.p key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.35, duration: 1 }} className={i === 0 ? "text-center text-xl font-semibold text-rose-deep sm:text-2xl" : "break-words"}>
                  {para}
                </motion.p>
              ))}
            </div>
            <div className="mx-auto mt-8 flex items-center justify-center gap-3"><span className="h-px w-12 bg-rose" /><span className="text-rose-deep">♡</span><span className="h-px w-12 bg-rose" /></div>
          </motion.article>
        )}
      </AnimatePresence>
    </section>
  );
}
