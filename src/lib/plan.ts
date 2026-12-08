import { EXERCISES, exercise } from "../data/exercises";
import { regionGroup } from "../data/muscles";
import type { Choices, Equip, Exercise, Focus, GroupId, RegionId } from "../data/types";

/** Một ô trong buổi tập: vùng cơ + điều kiện theo phần ưu tiên. */
export interface Slot {
  r: RegionId;
  /** chỉ có khi focus là một trong số này */
  only?: Focus[];
  /** bỏ đi khi focus là một trong số này */
  skip?: Focus[];
}
export interface DayTpl {
  name: string;
  slots: Slot[];
}
export interface Template {
  id: string;
  name: string;
  why: string;
  /** 7 phần tử, T2 → CN; null = nghỉ */
  week: (DayTpl | null)[];
}

const L: Focus[] = ["lower"];
const U: Focus[] = ["upper"];

// ── Buổi mẫu ──
const FULL_A: DayTpl = {
  name: "Toàn thân A",
  slots: [
    { r: "quads" }, { r: "glutes", only: L }, { r: "chest-mid" }, { r: "lats" },
    { r: "delt-side" }, { r: "hams", skip: U }, { r: "triceps", only: U }, { r: "abs-upper" },
  ],
};
const FULL_B: DayTpl = {
  name: "Toàn thân B",
  slots: [
    { r: "glutes" }, { r: "hams", only: L }, { r: "back-mid" }, { r: "chest-upper" },
    { r: "delt-rear" }, { r: "hip-abd", only: L }, { r: "biceps", only: U }, { r: "triceps", skip: L }, { r: "abs-lower" },
  ],
};
const UPPER: DayTpl = {
  name: "Thân trên",
  slots: [
    { r: "chest-mid", skip: L }, { r: "lats" }, { r: "chest-upper", skip: L }, { r: "back-mid" },
    { r: "delt-rear", only: L }, { r: "delt-side" }, { r: "triceps" }, { r: "biceps", skip: L },
    { r: "lats", only: U }, { r: "abs-upper", only: L },
  ],
};
const LOWER: DayTpl = {
  name: "Thân dưới",
  slots: [
    { r: "quads", skip: L }, { r: "glutes" }, { r: "hams" }, { r: "glutes", only: L },
    { r: "quads", only: L }, { r: "hip-abd", skip: U }, { r: "calves", skip: L }, { r: "abs-lower" },
  ],
};
const PUSH: DayTpl = {
  name: "Đẩy: Ngực · Vai · Tay sau",
  slots: [
    { r: "chest-mid" }, { r: "chest-upper" }, { r: "delt-front" }, { r: "delt-side" },
    { r: "chest-lower", skip: L }, { r: "triceps" }, { r: "triceps", skip: L },
  ],
};
const PULL: DayTpl = {
  name: "Kéo: Lưng · Tay trước · Trap",
  slots: [
    { r: "lats" }, { r: "back-mid" }, { r: "lats", skip: L }, { r: "delt-rear" },
    { r: "biceps" }, { r: "biceps", skip: L }, { r: "traps", skip: L },
  ],
};
const LEGS: DayTpl = {
  name: "Chân · Mông · Bụng",
  slots: [
    { r: "quads" }, { r: "hams" }, { r: "glutes" }, { r: "glutes", only: L }, { r: "hip-abd", only: L },
    { r: "quads", skip: U }, { r: "calves", skip: L }, { r: "abs-lower" }, { r: "abs-upper" },
  ],
};

export const TEMPLATES: Template[] = [
  {
    id: "full2", name: "Toàn thân 2 buổi",
    why: "Ít thời gian: mỗi buổi tập đủ các nhóm cơ chính, mỗi nhóm được tập 2 lần/tuần.",
    week: [null, FULL_A, null, null, FULL_B, null, null],
  },
  {
    id: "full3", name: "Toàn thân 3 buổi",
    why: "Lựa chọn tốt nhất cho người mới: học nhanh động tác, mỗi nhóm cơ tập 3 lần/tuần, có ngày nghỉ xen kẽ.",
    week: [FULL_A, null, FULL_B, null, FULL_A, null, null],
  },
  {
    id: "ul4", name: "Trên – Dưới (4 buổi)",
    why: "Tách thân trên và thân dưới, mỗi phần tập 2 lần/tuần. Cân bằng giữa thời gian và hiệu quả.",
    week: [UPPER, LOWER, null, UPPER, LOWER, null, null],
  },
  {
    id: "ulppl5", name: "Trên – Dưới – Đẩy – Kéo – Chân (5 buổi)",
    why: "Kết hợp hai kiểu chia phổ biến, mỗi nhóm cơ gần 2 lần/tuần, hai ngày nghỉ cuối tuần.",
    week: [UPPER, LOWER, null, PUSH, PULL, LEGS, null],
  },
  {
    id: "ppl6", name: "Đẩy – Kéo – Chân ×2 (6 buổi)",
    why: "Lịch Vector đang tập: T2 ngực-vai-tay sau, T3 lưng-tay trước-trap, T4 chân-bụng, lặp lại, CN nghỉ.",
    week: [PUSH, PULL, LEGS, PUSH, PULL, LEGS, null],
  },
  {
    id: "home5", name: "Tập ở nhà 5 buổi",
    why: "Không có dụng cụ thì khó tách riêng ngày kéo lưng, nên xen thân trên – thân dưới – toàn thân.",
    week: [UPPER, LOWER, null, UPPER, LOWER, FULL_B, null],
  },
  {
    id: "home6", name: "Tập ở nhà 6 buổi",
    why: "Toàn thân A/B xen kẽ — mỗi buổi nhẹ, mỗi nhóm cơ được tập nhiều lần trong tuần.",
    week: [FULL_A, FULL_B, FULL_A, FULL_B, FULL_A, FULL_B, null],
  },
];

export const WEEKDAYS = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];

export function templateFor(days: Choices["days"], equip: Equip = "gym"): Template {
  const id = equip === "body" && days >= 5 ? `home${days}` : days <= 2 ? "full2" : days === 3 ? "full3" : days === 4 ? "ul4" : days === 5 ? "ulppl5" : "ppl6";
  return TEMPLATES.find((t) => t.id === id)!;
}

// ── Dụng cụ ──
const EQUIP_RANK: Record<Equip, number> = { body: 0, dumbbell: 1, gym: 2 };
export const fitsEquip = (e: Exercise, have: Equip) => EQUIP_RANK[e.equip] <= EQUIP_RANK[have];

// ── Set × rep ──
export interface Dose {
  sets: string;
  reps: string;
  rest: number; // giây
}
export function dose(e: Exercise, goal: Choices["goal"], first: boolean): Dose {
  if (e.region === "cardio") return { sets: "1", reps: goal === "tone" ? "15–20 phút" : "10–15 phút", rest: 0 };
  if (e.id === "plank" || e.id === "side-plank") return { sets: "3", reps: "30–45 giây", rest: 45 };
  if (regionGroup(e.region) === "core") return { sets: "3", reps: "15–20", rest: 45 };
  if (e.region === "calves") return { sets: "3", reps: "15–20", rest: 45 };
  if (goal === "tone") return { sets: "3", reps: "12–15", rest: 60 };
  if (e.compound) return { sets: first ? "4" : "3", reps: "8–12", rest: 90 };
  return { sets: "3", reps: "10–15", rest: 60 };
}

// ── Chọn bài ──
export function candidates(r: RegionId, have: Equip): Exercise[] {
  return EXERCISES.filter((e) => e.region === r && fitsEquip(e, have));
}

/** Thứ tự ưu tiên khi tự chọn: hợp người mới, có dụng cụ "xịn" nhất người đó có. */
function score(e: Exercise, have: Equip, wantCompound: boolean): number {
  let s = 0;
  if (e.level === 3) s -= 10; // bài khó: chỉ chọn khi không còn bài khác
  if (wantCompound && e.compound) s += 4;
  if (!wantCompound && !e.compound) s += 1;
  s -= Math.abs(EQUIP_RANK[have] - EQUIP_RANK[e.equip]); // dùng đúng dụng cụ đang có
  return s;
}

export function pick(r: RegionId, have: Equip, used: Set<string>, wantCompound: boolean): Exercise | undefined {
  let list = candidates(r, have).filter((e) => !used.has(e.id));
  // không có bài chính cho vùng này với dụng cụ đang có → dùng bài có vùng này là cơ phụ
  if (!list.length)
    list = EXERCISES.filter((e) => (e.secondary ?? []).includes(r) && fitsEquip(e, have) && !used.has(e.id) && e.region !== "cardio");
  list.sort((a, b) => score(b, have, wantCompound) - score(a, have, wantCompound));
  return list[0];
}

export function alternatives(exId: string, have: Equip, dayIds: string[]): Exercise[] {
  const ex = exercise(exId);
  if (!ex) return [];
  return candidates(ex.region, have).filter((e) => e.id !== exId && !dayIds.includes(e.id));
}

// ── Lịch ──
export interface PlanItem {
  key: string; // "ngày.ô"
  ex: Exercise;
  dose: Dose;
}
export interface PlanDay {
  index: number; // 0 = Thứ 2
  label: string;
  name: string | null; // null = nghỉ
  items: PlanItem[];
  groups: GroupId[];
}
export interface Plan {
  choices: Choices;
  template: Template;
  days: PlanDay[];
}

export type Swaps = Record<string, string>;

export function buildPlan(choices: Choices, swaps: Swaps = {}): Plan {
  const template = templateFor(choices.days, choices.equip);
  const days = template.week.map((tpl, index): PlanDay => {
    const label = WEEKDAYS[index];
    if (!tpl) return { index, label, name: null, items: [], groups: [] };
    const used = new Set<string>();
    const items: PlanItem[] = [];
    const slots = tpl.slots.filter(
      (s) => (!s.only || s.only.includes(choices.focus)) && !(s.skip && s.skip.includes(choices.focus)),
    );
    slots.forEach((s, i) => {
      const key = `${index}.${i}`;
      const swapped = swaps[key] ? exercise(swaps[key]) : undefined;
      const ex =
        swapped && swapped.region === s.r && fitsEquip(swapped, choices.equip) && !used.has(swapped.id)
          ? swapped
          : pick(s.r, choices.equip, used, i < 3);
      if (!ex) return; // không có bài phù hợp dụng cụ → bỏ ô
      used.add(ex.id);
      items.push({ key, ex, dose: dose(ex, choices.goal, items.length === 0) });
    });
    // bài compound lên trước, bụng xuống cuối
    items.sort((a, b) => rank(a.ex) - rank(b.ex));
    if (choices.goal === "tone") {
      const c = pick("cardio", choices.equip, used, false);
      if (c) items.push({ key: `${index}.c`, ex: c, dose: dose(c, choices.goal, false) });
    }
    const groups = [...new Set(items.map((it) => regionGroup(it.ex.region)))];
    return { index, label, name: tpl.name, items, groups };
  });
  return { choices, template, days };
}

function rank(e: Exercise): number {
  const g = regionGroup(e.region);
  if (g === "cardio") return 3;
  if (g === "core") return 2;
  return e.compound ? 0 : 1;
}

// ── Mã hoá link chia sẻ ──
export const DEFAULT_CHOICES: Choices = { days: 3, focus: "balanced", goal: "muscle", equip: "gym" };

export function encode(c: Choices, swaps: Swaps): string {
  const p = new URLSearchParams({ d: String(c.days), f: c.focus, g: c.goal, e: c.equip });
  const s = Object.entries(swaps).map(([k, v]) => `${k}:${v}`).join(",");
  if (s) p.set("s", s);
  return p.toString();
}

export function decode(q: string): { choices: Choices; swaps: Swaps } | null {
  const p = new URLSearchParams(q);
  const d = Number(p.get("d"));
  const f = p.get("f");
  const g = p.get("g");
  const e = p.get("e");
  if (![2, 3, 4, 5, 6].includes(d)) return null;
  if (!["balanced", "upper", "lower"].includes(f ?? "")) return null;
  if (!["muscle", "tone"].includes(g ?? "")) return null;
  if (!["gym", "dumbbell", "body"].includes(e ?? "")) return null;
  const swaps: Swaps = {};
  for (const part of (p.get("s") ?? "").split(",")) {
    const [k, v] = part.split(":");
    if (k && v && /^\d\.\d+$/.test(k) && exercise(v)) swaps[k] = v;
  }
  return { choices: { days: d as Choices["days"], focus: f as Focus, goal: g as Choices["goal"], equip: e as Equip }, swaps };
}
