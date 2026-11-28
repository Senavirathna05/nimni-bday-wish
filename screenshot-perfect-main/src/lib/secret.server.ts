import { createHash, timingSafeEqual } from "node:crypto";
export function isCorrectSecret(input: string, expected: string): boolean {
  return timingSafeEqual(createHash("sha256").update(input.trim()).digest(), createHash("sha256").update(expected).digest());
}
