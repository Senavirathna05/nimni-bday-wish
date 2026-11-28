import { createServerFn } from "@tanstack/react-start";
import { useSession, setResponseHeader, getRequestUrl } from "@tanstack/react-start/server";
async function gateSession() {
  const password = process.env['SESSION_SECRET'];
  if (!password) throw new Error("Surprise settings are unavailable");
  setResponseHeader("Cache-Control", "no-store");
  const secure = getRequestUrl().protocol === "https:" || process.env['NODE_ENV'] === "production";
  return useSession<{ unlocked?: boolean }>({ password, name: "birthday-gate", maxAge: 604800, cookie: { httpOnly: true, secure, sameSite: secure ? "none" : "lax", partitioned: secure, path: "/" } });
}
export const checkSecret = createServerFn({ method: "POST" })
  .inputValidator((data: { password: string }) => {
    if (typeof data?.password !== "string" || data.password.length > 64) throw new Error("Invalid input");
    return data;
  })
  .handler(async ({ data }) => {
    const expected = process.env['SITE_PASSWORD'];
    if (!expected) throw new Error("Surprise settings are unavailable");
    const { isCorrectSecret } = await import("./secret.server");
    const ok = isCorrectSecret(data.password, expected);
    if (!ok) return { ok: false as const, content: null };
    const session = await gateSession();
    await session.update({ unlocked: true });
    const { MEMORIES, LETTER_LINES, SKY_MESSAGES, FINALE_LINES, SKY_FINAL } = await import("./birthday-content.server");
    return { ok: true as const, content: { MEMORIES, LETTER_LINES, SKY_MESSAGES, FINALE_LINES, SKY_FINAL } };
  });
export const getBirthdayContent = createServerFn({ method: "GET" }).handler(async () => {
  const session = await gateSession();
  if (!session.data.unlocked) return null;
  const { MEMORIES, LETTER_LINES, SKY_MESSAGES, FINALE_LINES, SKY_FINAL } = await import("./birthday-content.server");
  return { MEMORIES, LETTER_LINES, SKY_MESSAGES, FINALE_LINES, SKY_FINAL };
});
export const checkFinalSecret = createServerFn({ method: "POST" })
  .inputValidator((data: { password: string }) => {
    if (typeof data?.password !== "string" || data.password.length > 64) throw new Error("Invalid input");
    return data;
  })
  .handler(async ({ data }) => {
    const expected = process.env['FINAL_PASSWORD'];
    if (!expected) throw new Error("Final surprise settings are unavailable");
    const { isCorrectSecret } = await import("./secret.server");
    if (!isCorrectSecret(data.password, expected)) return { ok: false as const, letter: null };
    const { FINAL_LETTER } = await import("./final-letter.server");
    return { ok: true as const, letter: FINAL_LETTER };
  });
