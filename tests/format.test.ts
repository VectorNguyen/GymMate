import { describe, expect, it } from "vitest";
import { fmtDate, fmtKg, fold, suggest } from "../src/lib/format";

describe("định dạng", () => {
  it("kg dùng dấu phẩy, ngày dd/mm/yyyy, tìm không dấu", () => {
    expect(fmtKg(42.5)).toBe("42,5");
    expect(fmtKg(40)).toBe("40");
    expect(fmtDate("2026-12-05")).toBe("05/12/2026");
    expect(fold("Kéo xô máy Đạp đùi")).toBe("keo xo may dap dui");
  });
  it("gợi ý tăng tạ", () => {
    expect(suggest([{ kg: 40, reps: 12 }, { kg: 40, reps: 12 }], "8–12")).toContain("42,5 kg");
    expect(suggest([{ kg: 40, reps: 9 }], "8–12")).toContain("Giữ 40 kg");
    expect(suggest(undefined, "8–12")).toBeNull();
  });
});
