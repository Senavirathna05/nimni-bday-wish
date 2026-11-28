import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { BirthdayContentContext, type BirthdayContent } from "@/lib/birthday-content";
import { AnimatePresence, motion } from "framer-motion";
import { CakeSection } from "@/components/birthday/CakeSection";
import { Finale } from "@/components/birthday/Finale";
import { FinalSecret } from "@/components/birthday/FinalSecret";
import { Gallery } from "@/components/birthday/Gallery";
import { Gate } from "@/components/birthday/Gate";
import { Hero } from "@/components/birthday/Hero";
import { Intro } from "@/components/birthday/Intro";
import { Letter } from "@/components/birthday/Letter";
import { MusicControl } from "@/components/birthday/MusicControl";
import { MusicProvider } from "@/components/birthday/music-context";
import { SkyFullOfLove } from "@/components/birthday/SkyFullOfLove";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "A Little Surprise For Someone Special ♡" },
      { name: "description", content: "Someone has created a little world just for you, Nimni." },
      { property: "og:title", content: "A Little Surprise For Someone Special ♡" },
      { property: "og:description", content: "Someone has created a little world just for you, Nimni." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Index,
});

type Stage = "gate" | "intro" | "main";

function Index() {
  const [content, setContent] = useState<BirthdayContent | null>(null);
  const [stage, setStage] = useState<Stage>("gate");
  const unlock = (result: BirthdayContent) => { setContent(result); setStage("intro"); };
  const toMain = useCallback(() => setStage("main"), []);

  return (
    <MusicProvider>
      <main className="relative min-h-screen bg-background">
        <AnimatePresence mode="wait">
          {stage === "gate" && <Gate key="gate" onUnlock={unlock} />}
          {stage === "intro" && <Intro key="intro" onDone={toMain} />}
          {stage === "main" && content && <BirthdayContentContext.Provider key="main" value={content}><Experience onReplay={() => setStage("intro")} /></BirthdayContentContext.Provider>}
        </AnimatePresence>
        {stage !== "gate" && <MusicControl />}
      </main>
    </MusicProvider>
  );
}

function Experience({ onReplay }: { onReplay: () => void }) {
  const [secret, setSecret] = useState(false);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);
  if (secret) return <FinalSecret onBack={() => setSecret(false)} />;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.4 }}>
      <Hero />
      <Gallery />
      <Letter />
      <SkyFullOfLove />
      <CakeSection />
      <Finale onReplay={onReplay} onSecret={() => { setSecret(true); window.scrollTo({ top: 0 }); }} />
    </motion.div>
  );
}
