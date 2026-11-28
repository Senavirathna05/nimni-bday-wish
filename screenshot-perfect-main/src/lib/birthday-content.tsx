import { createContext, useContext } from "react";
export type BirthdayContent = { MEMORIES: { src?: string; caption: string }[]; LETTER_LINES: string[]; SKY_MESSAGES: string[]; FINALE_LINES: string[]; SKY_FINAL: string };
export const BirthdayContentContext = createContext<BirthdayContent | null>(null);
export function useBirthdayContent() { const content = useContext(BirthdayContentContext); if (!content) throw new Error("Surprise not unlocked"); return content; }
