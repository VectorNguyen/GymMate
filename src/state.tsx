import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { buildPlan, decode, DEFAULT_CHOICES, encode, type Plan, type Swaps } from "./lib/plan";
import { decodeWeek, encodeWeek, toPlan, type CustomWeek } from "./lib/custom";
import type { Choices } from "./data/types";

/**
 * Trạng thái lịch trong bộ nhớ trang. Lịch đi theo link chia sẻ;
 * phần lưu vào tài khoản nối ở bước backend.
 */
interface Ctx {
  plan: Plan;
  choices: Choices;
  swaps: Swaps;
  custom: CustomWeek | null;
  setPlan: (c: Choices, swaps: Swaps) => void;
  setCustom: (w: CustomWeek | null) => void;
  setChoices: (c: Choices) => void;
  shareUrl: string;
  /** chuỗi mô tả lịch hiện tại (dùng cho link và lưu tài khoản) */
  planQuery: string;
  /** áp lịch từ chuỗi; trả false nếu chuỗi hỏng */
  applyQuery: (q: string) => boolean;
  toast: (msg: string, tone?: "ok" | "warn") => void;
}

const C = createContext<Ctx | null>(null);

export function AppState({ children }: { children: ReactNode }) {
  const [choices, setChoicesRaw] = useState<Choices>(DEFAULT_CHOICES);
  const [swaps, setSwaps] = useState<Swaps>({});
  const [custom, setCustom] = useState<CustomWeek | null>(null);
  const [msg, setMsg] = useState<{ text: string; tone: "ok" | "warn" } | null>(null);

  const plan = useMemo(() => (custom ? toPlan(custom, choices) : buildPlan(choices, swaps)), [custom, choices, swaps]);
  const setPlan = useCallback((c: Choices, s: Swaps) => {
    setChoicesRaw(c);
    setSwaps(s);
  }, []);
  const toast = useCallback((text: string, tone: "ok" | "warn" = "ok") => {
    setMsg({ text, tone });
    window.setTimeout(() => setMsg((cur) => (cur?.text === text ? null : cur)), 2800);
  }, []);
  const q = encode(choices, custom ? {} : swaps) + (custom ? `&w=${encodeURIComponent(encodeWeek(custom))}` : "");
  const shareUrl = `${location.origin}${location.pathname}#/?${q}`;
  const applyQuery = useCallback((raw: string) => {
    const sp = new URLSearchParams(raw);
    const w = sp.get("w");
    sp.delete("w");
    sp.delete("s");
    const got = decode(sp.toString());
    const week = w ? decodeWeek(w) : null;
    if (!got || (w && !week)) return false;
    setChoicesRaw(got.choices);
    setSwaps(got.swaps);
    setCustom(week);
    return true;
  }, []);

  return (
    <C.Provider value={{ plan, choices, swaps, custom, setPlan, setCustom, setChoices: setChoicesRaw, shareUrl, planQuery: q, applyQuery, toast }}>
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
