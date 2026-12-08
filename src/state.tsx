import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { buildPlan, DEFAULT_CHOICES, encode, type Plan, type Swaps } from "./lib/plan";
import type { Choices } from "./data/types";

/**
 * Phase 2: trạng thái chỉ nằm trong bộ nhớ trang (chưa lưu đâu cả).
 * Phase 5 nối: lịch vào link + tài khoản, nhật ký và bảng xếp hạng lên cloud.
 */
interface Ctx {
  plan: Plan;
  choices: Choices;
  swaps: Swaps;
  setPlan: (c: Choices, swaps: Swaps) => void;
  shareUrl: string;
  toast: (msg: string, tone?: "ok" | "warn") => void;
}

const C = createContext<Ctx | null>(null);

export function AppState({ children }: { children: ReactNode }) {
  const [choices, setChoices] = useState<Choices>(DEFAULT_CHOICES);
  const [swaps, setSwaps] = useState<Swaps>({});
  const [msg, setMsg] = useState<{ text: string; tone: "ok" | "warn" } | null>(null);

  const plan = useMemo(() => buildPlan(choices, swaps), [choices, swaps]);
  const setPlan = useCallback((c: Choices, s: Swaps) => {
    setChoices(c);
    setSwaps(s);
  }, []);
  const toast = useCallback((text: string, tone: "ok" | "warn" = "ok") => {
    setMsg({ text, tone });
    window.setTimeout(() => setMsg((cur) => (cur?.text === text ? null : cur)), 2800);
  }, []);
  const shareUrl = `${location.origin}${location.pathname}#/?${encode(choices, swaps)}`;

  return (
    <C.Provider value={{ plan, choices, swaps, setPlan, shareUrl, toast }}>
      {children}
      {msg && <div className={`toast ${msg.tone}`} role="status">{msg.text}</div>}
    </C.Provider>
  );
}

export function useApp(): Ctx {
  const v = useContext(C);
  if (!v) throw new Error("useApp outside AppState");
  return v;
}
