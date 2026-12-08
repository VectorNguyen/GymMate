import { describe, expect, it } from "vitest";
import { best, cleanNickname, isBoardExercise, nicknameError, nicknameKey, rank, validateSet, vnMonth } from "../src/lib/pr";

const s = (id: string, date: string, kg: number, reps = 8) => ({ id, exId: "leg-press", date, kg, reps });

describe("kỷ lục và xếp hạng", () => {
  it("PR = kg lớn nhất, ngày = lần đầu đạt mức đó", () => {
    expect(best([])).toBeNull();
    expect(best([s("a", "2026-12-01", 100), s("b", "2026-12-03", 120), s("c", "2026-12-02", 120)])).toEqual({ kg: 120, achievedAt: "2026-12-02" });
  });

  it("AC-18 xếp kg giảm dần, bằng kg thì ai đạt trước đứng trên", () => {
    const r = rank([
      { uid: "a", nickname: "A", kg: 60, achievedAt: "2026-12-05" },
      { uid: "b", nickname: "B", kg: 80, achievedAt: "2026-12-06" },
      { uid: "c", nickname: "C", kg: 60, achievedAt: "2026-12-01" },
    ]);
    expect(r.map((x) => x.uid)).toEqual(["b", "c", "a"]);
  });

  it("AC-22 chặn số ngoài giới hạn và ngày tương lai", () => {
    expect(validateSet(42.5, 10, "2026-12-08", "2026-12-08")).toBeNull();
    expect(validateSet(501, 10, "2026-12-08", "2026-12-08")).toContain("0 đến 500");
    expect(validateSet(42.3, 10, "2026-12-08", "2026-12-08")).toContain("0,5");
    expect(validateSet(40, 0, "2026-12-08", "2026-12-08")).toContain("1 đến 100");
    expect(validateSet(40, 10, "2026-12-09", "2026-12-08")).toContain("tương lai");
  });

  it("AC-10 biệt danh 2–24 ký tự, so trùng không phân biệt hoa thường", () => {
    expect(nicknameError("V")).not.toBeNull();
    expect(nicknameError("x".repeat(25))).not.toBeNull();
    expect(nicknameError("  Vector  ")).toBeNull();
    expect(cleanNickname("  Minh   Trần ")).toBe("Minh Trần");
    expect(nicknameKey("Vector")).toBe(nicknameKey("VECTOR"));
  });

  it("tháng theo giờ Việt Nam", () => {
    expect(vnMonth(new Date("2026-11-30T18:30:00Z"))).toBe("2026-12");
    expect(vnMonth(new Date("2026-11-30T16:00:00Z"))).toBe("2026-11");
  });

  it("chỉ 6 bài lên bảng", () => {
    expect(isBoardExercise("leg-press")).toBe(true);
    expect(isBoardExercise("bench")).toBe(false);
  });
});
