import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Lock, LockOpen, Sparkles } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { checkSecret } from "@/lib/gate.functions";
import type { BirthdayContent } from "@/lib/birthday-content";
import { MagicField } from "./MagicField";
import { useMusic } from "./music-context";

const CUTE_ERRORS = [
  "Oops! That's not the magic key ♡ Try again?",
  "Not quite, pretty girl… one more try ✿",
  "The surprise is feeling shy — try again ♡",
  "Hmm… so close to the magic. Once more? ♡",
];

export function Gate({ onUnlock }: { onUnlock: (content: BirthdayContent) => void }) {
  const check = useServerFn(checkSecret);
  const { prime, play } = useMusic();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [busy, setBusy] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const unlockTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (unlockTimer.current !== null) clearTimeout(unlockTimer.current);
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy || unlocked) return;
    prime(); // inside the user gesture so music may start
    setBusy(true);
    setError(null);
    try {
      const { ok, content } = await check({ data: { password: value } });
      if (ok && content) {
        setUnlocked(true);
        play();
        unlockTimer.current = setTimeout(() => onUnlock(content), 9000);
      } else {
        setError(CUTE_ERRORS[attempts % CUTE_ERRORS.length] ?? null);
        setAttempts((a) => a + 1);
        setValue("");
      }
    } catch {
      setError("The magic got a little tangled… please try again ♡");
    } finally {
      setBusy(false);
    }
  }

  return (
    <motion.section
      key="gate"
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-dream px-5"
      exit={{ opacity: 0, scale: 1.06, filter: "blur(10px)" }}
      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
    >
      <MagicField petals={22} stars={40} butterflies={4} seed={11} />
      <div className="absolute left-1/2 top-1/2 h-[38rem] w-[38rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-soft-pink/50 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md"
      >
        <div className="glass relative rounded-[2rem] px-7 py-10 text-center shadow-glow sm:px-10 sm:py-12">
          <AnimatePresence mode="wait">
            {!unlocked ? (
              <motion.div key="form" exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }}>
                <motion.div
                  className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-rose text-primary-foreground shadow-glow"
                  animate={error ? { x: [0, -8, 8, -6, 6, 0] } : { y: [0, -5, 0] }}
                  transition={error ? { duration: 0.5 } : { duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  key={error ?? "idle"}
                >
                  <Lock className="h-7 w-7" />
                </motion.div>

                <p className="font-script text-3xl text-rose-deep">for you…</p>
                <h1 className="mt-2 text-4xl font-medium leading-[1.05] text-foreground sm:text-5xl">
                  A Little Surprise For Someone Special
                </h1>
                <p className="mx-auto mt-4 max-w-xs text-base font-light text-muted-foreground">
                  Someone has created a little world just for you…
                </p>

                <form onSubmit={onSubmit} className="mt-8 space-y-4">
                  <label htmlFor="secret" className="sr-only">
                    Secret code
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-rose-deep/70" />
                    <input
                      id="secret"
                      type="password"
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="Enter the secret code"
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                      className="h-14 w-full rounded-full border border-border bg-card/80 pl-12 pr-5 text-center text-lg tracking-[0.4em] text-foreground shadow-inner outline-none transition placeholder:tracking-normal placeholder:text-muted-foreground/70 focus:border-rose focus:ring-4 focus:ring-ring/30"
                    />
                  </div>
                  <Button type="submit" variant="dream" size="xl" className="w-full" disabled={busy || !value}>
                    {busy ? <Sparkles className="animate-spin" /> : null}
                    Unlock My Surprise ♡
                  </Button>
                </form>

                <div className="min-h-[2.5rem] pt-4" aria-live="polite">
                  <AnimatePresence mode="wait">
                    {error && (
                      <motion.p
                        key={error}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="font-hand text-xl text-rose-deep"
                      >
                        {error}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : (
              <Unlocking key="unlocking" />
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.section>
  );
}

function Unlocking() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center py-6">
      <div className="relative flex h-36 w-36 items-center justify-center">
        <motion.div
          className="absolute inset-0 rounded-full bg-rose/60 blur-2xl"
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: [0.4, 1.6, 1.2], opacity: [0, 1, 0.8] }}
          transition={{ duration: 1.6, delay: 0.6 }}
        />
        <motion.div
          className="absolute"
          initial={{ scale: 1, rotate: 0, opacity: 1 }}
          animate={{ scale: [1, 1.1, 0], rotate: [0, -12, 0], opacity: [1, 1, 0] }}
          transition={{ duration: 1, times: [0, 0.5, 1] }}
        >
          <motion.div initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: 0.35, duration: 0.05 }}>
            <Lock className="h-16 w-16 text-rose-deep" />
          </motion.div>
          <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35, duration: 0.05 }}>
            <LockOpen className="h-16 w-16 text-rose-deep" />
          </motion.div>
        </motion.div>
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.9, type: "spring", stiffness: 160, damping: 12 }}
          className="relative"
        >
          <Heart className="h-20 w-20 animate-heartbeat fill-rose-deep text-rose-deep drop-shadow-[0_0_30px_var(--rose)]" />
        </motion.div>
        {Array.from({ length: 10 }).map((_, i) => (
          <motion.span
            key={i}
            className="absolute h-2 w-2 rounded-full bg-gold"
            initial={{ x: 0, y: 0, opacity: 0 }}
            animate={{
              x: Math.cos((i / 10) * Math.PI * 2) * 90,
              y: Math.sin((i / 10) * Math.PI * 2) * 90,
              opacity: [0, 1, 0],
            }}
            transition={{ delay: 1, duration: 1.4, ease: "easeOut" }}
          />
        ))}
      </div>
      <motion.h2
        initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ delay: 1.3, duration: 1 }}
        className="mt-6 font-script text-5xl text-rose-deep"
      >
        Welcome, Sudu Bimmala! ♡
      </motion.h2>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="mt-3 text-sm uppercase tracking-[0.3em] text-muted-foreground"
      >
        your little world awaits
      </motion.p>
    </motion.div>
  );
}
