import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Music, VolumeX } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { useMusic } from "./music-context";

export function MusicControl() {
  const { playing, volume, toggle, setVolume } = useMusic();
  const [showVolume, setShowVolume] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1 }}
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full glass p-1.5"
      onMouseEnter={() => setShowVolume(true)}
      onMouseLeave={() => setShowVolume(false)}
    >
      <AnimatePresence>
        {showVolume && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 112, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="overflow-hidden pl-3"
          >
            <Slider
              aria-label="Music volume"
              value={[Math.round(volume * 100)]}
              max={100}
              step={1}
              onValueChange={([v]) => setVolume((v ?? 0) / 100)}
              className="w-24"
            />
          </motion.div>
        )}
      </AnimatePresence>
      <Button
        type="button"
        variant="dream"
        onClick={() => {
          toggle();
          setShowVolume(true);
        }}
        aria-label={playing ? "Turn music off" : "Turn music on"}
        aria-pressed={playing}
        title={playing ? "Turn music off" : "Turn music on"}
        className="relative h-11 min-w-28 gap-2 px-4"
      >
        {playing ? <Music className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
        <span>{playing ? "Music On" : "Music Off"}</span>
      </Button>
    </motion.div>
  );
}
