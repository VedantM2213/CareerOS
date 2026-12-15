"use client";
// Keeps your resume results in the browser (localStorage), so they survive
// page reloads and server restarts. Nothing is stored on the server.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { GapResult, Job, Letter, ResumeResult } from "./types";

type State = {
  resume: ResumeResult | null;
  gap: GapResult | null;
  jobs: Job[] | null;
  letter: Letter | null;
};

type Store = State & {
  ready: boolean; // true once we've read localStorage
  set: (patch: Partial<State>) => void;
  reset: () => void;
};

const EMPTY: State = { resume: null, gap: null, jobs: null, letter: null };
const KEY = "careeros:v2";
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(EMPTY);
  const [ready, setReady] = useState(false);

  // Load saved results once, when the page first opens
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setState({ ...EMPTY, ...JSON.parse(saved) });
    } catch {}
    setReady(true);
  }, []);

  // Save whenever something changes
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }, [state, ready]);

  const set = (patch: Partial<State>) => setState((s) => ({ ...s, ...patch }));
  const reset = () => setState(EMPTY);

  return <Ctx.Provider value={{ ...state, ready, set, reset }}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
