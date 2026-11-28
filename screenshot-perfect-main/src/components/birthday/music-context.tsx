import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AmbientPiano } from "@/lib/piano";

type MusicState = {
  playing: boolean;
  volume: number;
  prime: () => void;
  play: () => void;
  toggle: () => void;
  setVolume: (v: number) => void;
};

const MusicContext = createContext<MusicState | null>(null);

export function MusicProvider({ children }: { children: ReactNode }) {
  const pianoRef = useRef<AmbientPiano | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVol] = useState(0.55);

  useEffect(() => () => {
    pianoRef.current?.dispose();
    pianoRef.current = null;
  }, []);

  const piano = useCallback(() => {
    if (!pianoRef.current) pianoRef.current = new AmbientPiano();
    return pianoRef.current;
  }, []);

  const prime = useCallback(() => piano().prime(), [piano]);
  const play = useCallback(() => {
    piano().start();
    setPlaying(true);
  }, [piano]);
  const toggle = useCallback(() => {
    const p = piano();
    if (p.playing) {
      p.stop();
      setPlaying(false);
    } else {
      p.start();
      setPlaying(true);
    }
  }, [piano]);
  const setVolume = useCallback(
    (v: number) => {
      setVol(v);
      piano().setVolume(v);
    },
    [piano],
  );

  const value = useMemo(
    () => ({ playing, volume, prime, play, toggle, setVolume }),
    [playing, volume, prime, play, toggle, setVolume],
  );
  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error("useMusic must be used inside MusicProvider");
  return ctx;
}
