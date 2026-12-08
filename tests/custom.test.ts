import { describe, expect, it } from "vitest";
import { exercise } from "../src/data/exercises";
import { regionGroup } from "../src/data/muscles";
import { buildPlan, fitsEquip } from "../src/lib/plan";
import { addable, autoName, decodeWeek, encodeWeek, fromPlan, move, suggestFor, toPlan } from "../src/lib/custom";
import type { Choices } from "../src/data/types";

const c: Choices = { days: 4, focus: "balanced", goal: "muscle", equip: "gym" };

describe("lịch tự chỉnh", () => {
  it("chép lịch gợi ý → tự chỉnh → hiện y hệt", () => {
    const base = buildPlan(c);
    const back = toPlan(fromPlan(base), c);
    expect(back.days.map((d) => d.items.map((i) => i.ex.id))).toEqual(base.days.map((d) => d.items.map((i) => i.ex.id)));
    expect(back.days.filter((d) => d.name).length).toBe(4);
  });

  it("tự chọn nhóm cơ → gợi ý đúng nhóm, hợp dụng cụ, không trùng", () => {
    const ids = suggestFor(["chest", "arms"], "dumbbell");
    expect(ids.length).toBeGreaterThan(2);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      const e = exercise(id)!;
      expect(["chest", "arms"]).toContain(regionGroup(e.region));
      expect(fitsEquip(e, "dumbbell")).toBe(true);
    }
    expect(suggestFor(["chest"], "gym", ids)).not.toContain(ids[0]);
  });

  it("bài để thêm: lọc theo nhóm, bỏ bài đã có", () => {
    const list = addable(["legs"], "gym", ["hip-thrust"]);
    expect(list.every((e) => regionGroup(e.region) === "legs")).toBe(true);
    expect(list.some((e) => e.id === "hip-thrust")).toBe(false);
  });

  it("tên tự đặt theo nhóm cơ", () => {
    expect(autoName(["chest", "arms", "core"])).toBe("Ngực · Tay");
    expect(autoName([])).toBe("Buổi tập");
  });

  it("đổi thứ tự bài", () => {
    expect(move(["a", "b", "c"], 2, 0)).toEqual(["c", "a", "b"]);
    expect(move(["a", "b"], 0, -1)).toEqual(["a", "b"]);
  });

  it("link chia sẻ giữ đúng lịch tự chỉnh, kể cả tên có dấu và ký tự đặc biệt", () => {
    const week = [
      { name: "Ngực & Tay sau ~ nặng*", ex: ["bench", "pushdown"] }, null, { name: "Mông", ex: ["hip-thrust", "rdl"] },
      null, null, { name: "", ex: [] }, null,
    ];
    expect(decodeWeek(encodeWeek(week))).toEqual(week);
  });

  it("link hỏng bị từ chối; bài không tồn tại bị bỏ", () => {
    expect(decodeWeek("abc")).toBeNull();
    expect(decodeWeek("-~-~-~-~-~-")).toBeNull();
    expect(decodeWeek("A*bench,khong-co~-~-~-~-~-~-")![0]).toEqual({ name: "A", ex: ["bench"] });
  });
});
