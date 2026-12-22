import { useEffect, useState } from "react";
import { z } from "zod";
import { defaults, type Look, type Preferences } from "@/lib/stylist";
import type { ChatMessage } from "@/components/stylefit/stylist-chat";

export interface Session {
  prefs: Preferences;
  /** The preferences the visible looks were generated with. */
  used: Preferences;
  looks: Look[];
  chat: ChatMessage[];
  message: string;
  round: number;
}

const KEY = "stylefit-stylist-v1";
export const freshSession: Session = { prefs: defaults, used: defaults, looks: [], chat: [], message: "", round: 0 };
const shape = z.object({ prefs: z.looseObject({ gender: z.string(), styles: z.array(z.string()) }), used: z.looseObject({ gender: z.string() }), looks: z.array(z.unknown()), chat: z.array(z.unknown()), message: z.string(), round: z.number() });
const isSession = (value: unknown): value is Session => shape.safeParse(value).success;

/** Keeps the stylist's memory for as long as the browser tab is open. */
export function useStylistSession() {
  const [session, setSession] = useState<Session>(freshSession);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(window.sessionStorage.getItem(KEY) ?? "null");
      if (isSession(stored)) setSession(stored);
    } catch {
      // A blocked or corrupt store just means starting fresh.
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      window.sessionStorage.setItem(KEY, JSON.stringify(session));
    } catch {
      // The session still works from memory.
    }
  }, [session, ready]);
  return [session, setSession, ready] as const;
}
