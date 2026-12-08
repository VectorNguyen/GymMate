import { describe, expect, it } from "vitest";
import { exportCode, lastFor, merge, parse, recordSession, regionVolume, suggest, type Store } from "../src/lib/log";

const empty: Store = { v: 1, logs: [] };

describe("ghi tạ", () => {
  it("ghi, ghi đè cùng ngày, bỏ set trống", () => {
    let s = recordSession(empty, "2026-12-01", "bench", [{ kg: 40, reps: 10 }, { kg: 40, reps: 0 }]);
    expect(s.logs).toHaveLength(1);
    expect(s.logs[0].sets).toHaveLength(1);
    s = recordSession(s, "2026-12-01", "bench", [{ kg: 42.5, reps: 8 }]);
    expect(s.logs).toHaveLength(1);
    expect(s.logs[0].sets[0].kg).toBe(42.5);
    s = recordSession(s, "2026-12-01", "bench", []);
    expect(s.logs).toHaveLength(0);
  });

  it("lần trước + gợi ý tăng tạ", () => {
    let s = recordSession(empty, "2026-12-01", "bench", [{ kg: 40, reps: 12 }, { kg: 40, reps: 12 }]);
    s = recordSession(s, "2026-12-03", "bench", [{ kg: 40, reps: 9 }]);
    expect(lastFor(s, "bench", "2026-12-03")!.date).toBe("2026-12-01");
    expect(suggest(lastFor(s, "bench", "2026-12-03"), "8–12")).toContain("42,5 kg");
    expect(suggest(lastFor(s, "bench", "2026-12-05"), "8–12")).toContain("Giữ 40 kg");
    expect(suggest(undefined, "8–12")).toBeNull();
  });

  it("thể tích theo vùng trong 7 ngày", () => {
    let s = recordSession(empty, "2026-12-07", "bench", [{ kg: 40, reps: 10 }, { kg: 40, reps: 10 }]);
    s = recordSession(s, "2026-11-20", "lat-pulldown", [{ kg: 30, reps: 10 }]);
    const m = regionVolume(s, 7, new Date(2026, 11, 8));
    expect(m.get("chest-mid")).toBe(2);
    expect(m.get("triceps")).toBe(1);
    expect(m.has("lats")).toBe(false);
  });

  it("AC-10 sao lưu → khôi phục giữ nguyên dữ liệu; mã hỏng bị từ chối", () => {
    const s = recordSession({ ...empty, plan: "d=3" }, "2026-12-01", "bench", [{ kg: 40, reps: 10 }]);
    expect(parse(exportCode(s))).toEqual(s);
    expect(parse("không phải json")).toBeNull();
    expect(parse('{"v":2,"logs":[]}')).toBeNull();
    const other = recordSession(empty, "2026-12-02", "squat", [{ kg: 60, reps: 5 }]);
    expect(merge(other, s).logs.map((l) => l.exId)).toEqual(["bench", "squat"]);
  });
});
