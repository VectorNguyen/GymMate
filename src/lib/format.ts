/** Số kg kiểu Việt Nam: 42,5 — số nguyên giữ nguyên. */
export const fmtKg = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".", ","));

/** "2026-12-05" → "05/12/2026" */
export const fmtDate = (d: string) => d.split("-").reverse().join("/");

/** Bỏ dấu tiếng Việt để tìm kiếm. */
export const fold = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

/** Gợi ý tăng tiến từ lần trước (spec AC-15). */
export function suggest(last: { kg: number; reps: number }[] | undefined, reps: string): string | null {
  if (!last?.length) return null;
  const top = Number(reps.split(/[–-]/).pop());
  const kg = Math.max(...last.map((x) => x.kg));
  const allTop = Number.isFinite(top) && last.every((x) => x.reps >= top);
  if (kg <= 0) return allTop ? "Lần trước đạt đủ rep — thử bản khó hơn." : "Cố thêm 1–2 rep mỗi set.";
  if (allTop) return `Lần trước đạt ${top} rep mọi set — thử ${fmtKg(kg + (kg < 20 ? 1 : 2.5))} kg.`;
  return `Giữ ${fmtKg(kg)} kg, cố thêm 1–2 rep mỗi set.`;
}
