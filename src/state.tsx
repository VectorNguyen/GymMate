import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { load, save, type Store } from "./lib/log";
import { buildPlan, decode, DEFAULT_CHOICES, encode, type Plan, type Swaps } from "./lib/plan";
import type { Choices, GroupId } from "./data/types";

interface Ctx {
  store: Store;
  setStore: (fn: (s: Store) => Store) => void;
  plan: Plan;
  choices: Choices;
  swaps: Swaps;
  setPlan: (c: Choices, swaps: Swaps) => void;
  shareUrl: string;
  toast: (msg: string) => void;
  /** lưu thất bại (trình duyệt chặn bộ nhớ) */
  storageOk: boolean;
}

const C = createContext<Ctx | null>(null);

export function AppState({ children }: { children: ReactNode }) {
  const [store, setRaw] = useState<Store>(() => load());
  const [storageOk, setOk] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const setStore = useCallback((fn: (s: Store) => Store) => {
    setRaw((prev) => {
      const next = fn(prev);
      setOk(save(next));
      return next;
    });
  }, []);

  const parsed = useMemo(() => (store.plan ? decode(store.plan) : null), [store.plan]);
  const choices = parsed?.choices ?? DEFAULT_CHOICES;
  const swaps = useMemo(() => parsed?.swaps ?? {}, [parsed]);
  const plan = useMemo(() => buildPlan(choices, swaps), [choices, swaps]);

  const setPlan = useCallback((c: Choices, s: Swaps) => setStore((st) => ({ ...st, plan: encode(c, s) })), [setStore]);

  const toast = useCallback((m: string) => {
    setMsg(m);
    window.setTimeout(() => setMsg((cur) => (cur === m ? null : cur)), 2600);
  }, []);

  const shareUrl = `${location.origin}${location.pathname}#/?${encode(choices, swaps)}`;

  const value: Ctx = { store, setStore, plan, choices, swaps, setPlan, shareUrl, toast, storageOk };
  return (
    <C.Provider value={value}>
      {children}
      {msg && <div className="toast" role="status">{msg}</div>}
    </C.Provider>
  );
}

export function useApp(): Ctx {
  const v = useContext(C);
  if (!v) throw new Error("useApp outside AppState");
  return v;
}

export const groupColor = (g: GroupId) => `var(--g-${g})`;
export const imgUrl = (img: string, n: 0 | 1 = 0) => `${import.meta.env.BASE_URL}ex/${img}_${n}.webp`;
