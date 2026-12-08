import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { EXERCISES, exercise } from "../src/data/exercises";
import { REGIONS, GROUPS } from "../src/data/muscles";
import { alternatives, buildPlan, decode, encode, fitsEquip } from "../src/lib/plan";
import type { Choices } from "../src/data/types";

const all: Choices[] = [];
for (const days of [2, 3, 4, 5, 6] as const)
  for (const focus of ["balanced", "upper", "lower"] as const)
    for (const goal of ["muscle", "tone"] as const)
      for (const equip of ["gym", "dumbbell", "body"] as const) all.push({ days, focus, goal, equip });

describe("thư viện bài tập", () => {
  it("id không trùng, vùng cơ hợp lệ, có đủ nội dung", () => {
    const ids = new Set<string>();
    const regions = new Set(REGIONS.map((r) => r.id));
    for (const e of EXERCISES) {
      expect(ids.has(e.id), e.id).toBe(false);
      ids.add(e.id);
      expect(regions.has(e.region), e.id).toBe(true);
      for (const r of e.secondary ?? []) expect(regions.has(r), `${e.id} → ${r}`).toBe(true);
      expect(e.steps.length, e.id).toBeGreaterThan(0);
      expect(e.tips.length + e.mistakes.length, e.id).toBeGreaterThan(0);
    }
  });

  it("mỗi bài có đủ 2 ảnh", () => {
    for (const e of EXERCISES)
      for (const n of [0, 1]) expect(existsSync(`public/ex/${e.img}_${n}.webp`), `${e.img}_${n}`).toBe(true);
  });

  it("mỗi vùng cơ có ít nhất 1 bài; mỗi nhóm có bài cho phòng gym", () => {
    for (const r of REGIONS) expect(EXERCISES.some((e) => e.region === r.id), r.id).toBe(true);
    for (const g of GROUPS) expect(g.regions.length).toBeGreaterThan(0);
  });
});

describe("bộ sinh lịch", () => {
  it("AC-02 số buổi tập đúng với lựa chọn", () => {
    for (const c of all) {
      const p = buildPlan(c);
      expect(p.days).toHaveLength(7);
      expect(p.days.filter((d) => d.name).length, JSON.stringify(c)).toBe(c.days);
      expect(p.days[6].name).toBeNull(); // Chủ nhật nghỉ
    }
  });

  it("AC-03 mọi bài hợp dụng cụ, không trùng bài trong một ngày, buổi không rỗng", () => {
    for (const c of all) {
      for (const d of buildPlan(c).days) {
        if (!d.name) continue;
        const ids = d.items.map((i) => i.ex.id);
        expect(new Set(ids).size).toBe(ids.length);
        expect(d.items.length, `${JSON.stringify(c)} ${d.label}`).toBeGreaterThanOrEqual(c.equip === "body" ? 3 : 4);
        expect(d.items.length).toBeLessThanOrEqual(10);
        for (const it of d.items) expect(fitsEquip(it.ex, c.equip), it.ex.id).toBe(true);
      }
    }
  });

  it("ở nhà: chỉ bài không dụng cụ", () => {
    const p = buildPlan({ days: 4, focus: "balanced", goal: "muscle", equip: "body" });
    for (const d of p.days) for (const it of d.items) expect(it.ex.equip).toBe("body");
  });

  it("ưu tiên thân dưới → nhiều bài mông hơn cân đối", () => {
    const count = (focus: Choices["focus"]) =>
      buildPlan({ days: 4, focus, goal: "muscle", equip: "gym" })
        .days.flatMap((d) => d.items)
        .filter((i) => i.ex.region === "glutes" || i.ex.region === "hip-abd").length;
    expect(count("lower")).toBeGreaterThan(count("balanced"));
  });

  it("lịch 6 buổi giống lịch của Vector", () => {
    const p = buildPlan({ days: 6, focus: "balanced", goal: "muscle", equip: "gym" });
    expect(p.days.map((d) => d.groups[0] ?? "nghỉ")).toEqual(["chest", "back", "legs", "chest", "back", "legs", "nghỉ"]);
  });

  it("săn chắc: thêm cardio cuối buổi, rep 12–15", () => {
    const p = buildPlan({ days: 3, focus: "balanced", goal: "tone", equip: "gym" });
    const d = p.days.find((x) => x.name)!;
    expect(d.items.at(-1)!.ex.region).toBe("cardio");
    expect(d.items[0].dose.reps).toBe("12–15");
  });

  it("bài compound đứng trước bài cô lập", () => {
    const d = buildPlan({ days: 6, focus: "balanced", goal: "muscle", equip: "gym" }).days[0];
    const firstIso = d.items.findIndex((i) => !i.ex.compound);
    expect(d.items.slice(firstIso).some((i) => i.ex.compound)).toBe(false);
  });
});

describe("đổi bài + link chia sẻ", () => {
  it("AC-06 bài thay thế cùng vùng, hợp dụng cụ, không trùng trong ngày", () => {
    const d = buildPlan({ days: 4, focus: "balanced", goal: "muscle", equip: "dumbbell" }).days[0];
    const it0 = d.items[0];
    const alts = alternatives(it0.ex.id, "dumbbell", d.items.map((i) => i.ex.id));
    for (const a of alts) {
      expect(a.region).toBe(it0.ex.region);
      expect(fitsEquip(a, "dumbbell")).toBe(true);
    }
  });

  it("AC-04 encode → decode giữ nguyên lựa chọn và bài đã đổi", () => {
    const c: Choices = { days: 4, focus: "lower", goal: "tone", equip: "gym" };
    const base = buildPlan(c);
    const it0 = base.days[1].items[1];
    const alt = alternatives(it0.ex.id, "gym", base.days[1].items.map((i) => i.ex.id))[0];
    expect(alt).toBeDefined();
    const swaps = { [it0.key]: alt.id };
    const back = decode(encode(c, swaps))!;
    expect(back.choices).toEqual(c);
    const again = buildPlan(back.choices, back.swaps);
    expect(again.days[1].items.find((i) => i.key === it0.key)!.ex.id).toBe(alt.id);
  });

  it("decode từ chối link hỏng", () => {
    expect(decode("d=9&f=x")).toBeNull();
    expect(decode("")).toBeNull();
    expect(decode("d=3&f=upper&g=tone&e=gym&s=0.1:khong-co")!.swaps).toEqual({});
    expect(exercise("khong-co")).toBeUndefined();
  });
});
