import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Optional language help. When AI_API_URL, AI_API_KEY and AI_MODEL are set, a free-form message is
 * rewritten into wording the rule engine understands. Products are always chosen by the rule
 * engine from the catalogue, so the model can never invent one. The key never reaches the browser.
 */
const replySchema = z.object({ choices: z.array(z.object({ message: z.object({ content: z.string() }) })).min(1) });

const instructions = "You translate a fashion shopper's message (any language) into one short English command. Use only this vocabulary: occasions (college, office, interview, meeting, birthday, date, wedding, party, club, festival, travel, vacation, gym, daily, farewell, family function); styles (streetwear, old money, quiet luxury, minimal, casual, smart casual, formal, korean, y2k, vintage, sporty, athleisure, preppy, indie, grunge, luxury, business casual); colours; 'under ₹N'; 'no <colour>'; winter; summer; loose; fitted; or 'replace the <item> with <colour> <item>'. Reply with the command only. If the message is not about clothes, reply NONE.";

// Basic cost guard for this public endpoint. It is per server instance, not per visitor.
const LIMIT_PER_MINUTE = 30;
let windowStart = 0;
let calls = 0;

function withinLimit() {
  const now = Date.now();
  if (now - windowStart > 60_000) {
    windowStart = now;
    calls = 0;
  }
  calls += 1;
  return calls <= LIMIT_PER_MINUTE;
}

export const rewriteRequest = createServerFn({ method: "POST" })
  .validator(z.object({ message: z.string().min(1).max(300) }))
  .handler(async ({ data }): Promise<{ command: string | null }> => {
    // Any OpenAI-compatible chat completions endpoint works.
    const url = process.env["AI_API_URL"];
    const key = process.env["AI_API_KEY"];
    const model = process.env["AI_MODEL"];
    if (!url || !key || !model || !withinLimit()) return { command: null };
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          messages: [{ role: "system", content: instructions }, { role: "user", content: data.message }],
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) {
        console.error(`Stylist AI request failed with status ${response.status}`);
        return { command: null };
      }
      const parsed = replySchema.safeParse(await response.json());
      const command = parsed.success ? parsed.data.choices[0]?.message.content.trim() : undefined;
      return { command: command && command !== "NONE" ? command.slice(0, 200) : null };
    } catch (error) {
      console.error("Stylist AI unavailable", error);
      return { command: null };
    }
  });
