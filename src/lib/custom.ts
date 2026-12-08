import { EXERCISES, exercise } from "../data/exercises";
import { group, regionGroup } from "../data/muscles";
import type { Choices, Equip, GroupId } from "../data/types";
import { WEEKDAYS, dose, fitsEquip, pick, type Plan, type PlanItem } from "./plan";

/**
 * Lịch tự chỉnh: người dùng tự chọn ngày tập, nhóm cơ và bài.
 * Mỗi ngày: null = nghỉ, hoặc { name, ex: danh sách id bài theo thứ tự }.
 */
export interface CustomDay {
  name: string;
  ex: string[];
}
export type CustomWeek = (CustomDay | null)[];

export const MAX_EX_PER_DAY = 12;
export const MAX_NAME = 40;

/** Chép lịch đang hiện (gợi ý) thành lịch tự chỉnh để bắt đầu sửa. */
export function fromPlan(plan: Plan): CustomWeek {
  return plan.days.map((d) => (d.name ? { name: d.name, ex: d.items.map((it) => it.ex.id) } : null));
}

/** Đổi lịch tự chỉnh thành Plan để các màn hình dùng chung. */
export function toPlan(week: CustomWeek, choices: Choices): Plan {
  const days = WEEKDAYS.map((label, index) => {
    const d = week[index];
    if (!d) return { index, label, name: null, items: [], groups: [] };
    const items: PlanItem[] = d.ex
      .map((id) => exercise(id))
      .filter((e): e is NonNullable<typeof e> => !!e)
      .map((ex, k) => ({ key: `${index}.${k}`, ex, dose: dose(ex, choices.goal, k === 0) }));
    const groups = [...new Set(items.map((it) => regionGroup(it.ex.region)))];
    return { index, label, name: d.name || autoName(groups), items, groups };
  });
  return {
    choices,
    template: { id: "custom", name: "Lịch của tôi", why: "Lịch bạn tự tạo — bấm “Chọn ngày và bài tập” để đổi ngày, nhóm cơ hoặc bài.", week: [] },
    days,
  };
}

/** Tên ngày tự đặt theo nhóm cơ, ví dụ "Ngực · Tay". */
export function autoName(groups: GroupId[]): string {
  const main = groups.filter((g) => g !== "cardio" && g !== "core");
  const use = main.length ? main : groups;
  return use.length ? use.map((g) => group(g).name).join(" · ") : "Buổi tập";
}

/** Gợi ý bài cho các nhóm cơ đã chọn: mỗi vùng chính của nhóm một bài, bỏ bài đã có. */
export function suggestFor(groups: GroupId[], equip: Equip, existing: string[] = []): string[] {
  const used = new Set(existing);
  const out: string[] = [];
  const PER_GROUP: Record<GroupId, number> = { chest: 3, back: 3, shoulders: 2, arms: 2, legs: 4, core: 2, cardio: 1 };
  for (const g of groups) {
    const regions = group(g).regions;
    let n = 0;
    for (let round = 0; round < 2 && n < PER_GROUP[g]; round++) {
      for (const r of regions) {
        if (n >= PER_GROUP[g]) break;
        const ex = pick(r, equip, used, n === 0);
        if (!ex) continue;
        used.add(ex.id);
        out.push(ex.id);
        n++;
      }
    }
  }
  return out;
}

/** Bài để chọn thêm: thuộc nhóm đã chọn (hoặc tất cả), hợp dụng cụ, chưa có trong ngày. */
export function addable(groups: GroupId[], equip: Equip, existing: string[]): typeof EXERCISES {
  return EXERCISES.filter(
    (e) => fitsEquip(e, equip) && !existing.includes(e.id) && (!groups.length || groups.includes(regionGroup(e.region))),
  );
}

export function move<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const a = [...arr];
  const [x] = a.splice(from, 1);
  a.splice(to, 0, x);
  return a;
}

// ── Mã hoá vào link: "-" = nghỉ; ngày tập = tên*id,id ; các ngày nối bằng "~" ──
export function encodeWeek(week: CustomWeek): string {
  return week
    .map((d) => (d ? `${encodeURIComponent(d.name.slice(0, MAX_NAME)).replace(/~/g, "%7E").replace(/\*/g, "%2A")}*${d.ex.join(",")}` : "-"))
    .join("~");
}

export function decodeWeek(s: string): CustomWeek | null {
  const parts = s.split("~");
  if (parts.length !== 7) return null;
  const week: CustomWeek = [];
  for (const p of parts) {
    if (p === "-") {
      week.push(null);
      continue;
    }
    const star = p.indexOf("*");
    if (star < 0) return null;
    let name: string;
    try {
      name = decodeURIComponent(p.slice(0, star)).slice(0, MAX_NAME);
    } catch {
      return null;
    }
    const ex = p.slice(star + 1).split(",").filter((id) => !!exercise(id)).slice(0, MAX_EX_PER_DAY);
    week.push({ name, ex: [...new Set(ex)] });
  }
  return week;
}
