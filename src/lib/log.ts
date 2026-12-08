import { exercise } from "../data/exercises";
import type { RegionId } from "../data/types";

/** Dữ liệu cá nhân, chỉ nằm trong trình duyệt của từng máy. */
export interface SetLog {
  kg: number | null; // null = không dùng tạ
  reps: number;
}
export interface Session {
  date: string; // YYYY-MM-DD theo giờ máy
  exId: string;
  sets: SetLog[];
}
export interface Store {
  v: 1;
  logs: Session[];
  /** lịch đang theo (chuỗi query của link chia sẻ) */
  plan?: string;
}

const KEY = "gymmate.v1";
const EMPTY: Store = { v: 1, logs: [] };

export function today(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function daysAgo(n: number, from = new Date()): string {
  const d = new Date(from);
  d.setDate(d.getDate() - n);
  return today(d);
}

export function load(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY, logs: [] };
    const s = parse(raw);
    return s ?? { ...EMPTY, logs: [] };
  } catch {
    return { ...EMPTY, logs: [] };
  }
}

export function save(s: Store): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

/** Ghi (hoặc ghi đè) buổi của một bài trong một ngày. Bỏ set trống. */
export function recordSession(s: Store, date: string, exId: string, sets: SetLog[]): Store {
  const clean = sets.filter((x) => x.reps > 0);
  const logs = s.logs.filter((l) => !(l.date === date && l.exId === exId));
  if (clean.length) logs.push({ date, exId, sets: clean });
  logs.sort((a, b) => a.date.localeCompare(b.date));
  return { ...s, logs };
}

/** Lần tập gần nhất của bài này, trước ngày `before`. */
export function lastFor(s: Store, exId: string, before: string): Session | undefined {
  for (let i = s.logs.length - 1; i >= 0; i--) {
    const l = s.logs[i];
    if (l.exId === exId && l.date < before) return l;
  }
  return undefined;
}

export function sessionOn(s: Store, exId: string, date: string): Session | undefined {
  return s.logs.find((l) => l.exId === exId && l.date === date);
}

/**
 * Gợi ý tăng tiến: nếu mọi set lần trước đều chạm mức rep cao nhất → tăng tạ;
 * chưa chạm → giữ tạ, cố thêm 1–2 rep.
 */
export function suggest(last: Session | undefined, reps: string): string | null {
  if (!last || !last.sets.length) return null;
  const top = Number(reps.split(/[–-]/).pop());
  const kg = Math.max(...last.sets.map((x) => x.kg ?? 0));
  const allTop = Number.isFinite(top) && last.sets.every((x) => x.reps >= top);
  if (kg <= 0) return allTop ? "Lần trước đạt đủ rep — thử bản khó hơn hoặc thêm tạ." : "Cố thêm 1–2 rep mỗi set so với lần trước.";
  if (allTop) return `Lần trước đạt ${top} rep mọi set — thử ${fmtKg(kg + (kg < 20 ? 1 : 2.5))} kg.`;
  return `Giữ ${fmtKg(kg)} kg, cố thêm 1–2 rep mỗi set.`;
}

export const fmtKg = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".", ","));

/** Số set mỗi vùng cơ đã tập trong `days` ngày gần nhất (vùng chính = 1, vùng phụ = 0,5). */
export function regionVolume(s: Store, days = 7, now = new Date()): Map<RegionId, number> {
  const from = daysAgo(days - 1, now);
  const m = new Map<RegionId, number>();
  for (const l of s.logs) {
    if (l.date < from) continue;
    const ex = exercise(l.exId);
    if (!ex) continue;
    const n = l.sets.length;
    m.set(ex.region, (m.get(ex.region) ?? 0) + n);
    for (const r of ex.secondary ?? []) m.set(r, (m.get(r) ?? 0) + n / 2);
  }
  return m;
}

// ── Sao lưu ──
export function exportCode(s: Store): string {
  return JSON.stringify(s);
}

export function parse(raw: string): Store | null {
  try {
    const o = JSON.parse(raw.trim());
    if (!o || o.v !== 1 || !Array.isArray(o.logs)) return null;
    const logs: Session[] = [];
    for (const l of o.logs) {
      if (typeof l?.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(l.date)) continue;
      if (typeof l.exId !== "string" || !Array.isArray(l.sets)) continue;
      const sets = l.sets
        .filter((x: unknown): x is SetLog => typeof (x as SetLog)?.reps === "number")
        .map((x: SetLog) => ({ kg: typeof x.kg === "number" ? x.kg : null, reps: x.reps }));
      logs.push({ date: l.date, exId: l.exId, sets });
    }
    return { v: 1, logs, plan: typeof o.plan === "string" ? o.plan : undefined };
  } catch {
    return null;
  }
}

/** Gộp bản sao lưu vào dữ liệu hiện có; trùng ngày + bài thì lấy bản sao lưu. */
export function merge(cur: Store, inc: Store): Store {
  let out: Store = { ...cur, plan: cur.plan ?? inc.plan };
  for (const l of inc.logs) out = recordSession(out, l.date, l.exId, l.sets);
  return out;
}
