import { useSyncExternalStore } from "react";
import type { FitState } from "@/lib/fit-logic";

const KEY = "stylefit-fit-v1";
const empty: FitState = { pending: [], answers: {}, wardrobe: [] };
let cache: FitState | undefined;
const listeners = new Set<() => void>();

function read(): FitState {
  if (!cache) {
    try {
      cache = { ...empty, ...JSON.parse(window.localStorage.getItem(KEY) ?? "{}") } as FitState;
    } catch {
      cache = empty;
    }
  }
  return cache;
}

export function updateFit(change: (state: FitState) => Partial<FitState>) {
  const state = read();
  cache = { ...state, ...change(state) };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Storage blocked: keep working from memory.
  }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const useFit = () => useSyncExternalStore(subscribe, read, () => empty);
