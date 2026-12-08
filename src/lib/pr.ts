/** Kỷ lục (PR) và bảng xếp hạng — logic thuần, không phụ thuộc Firebase. */

/** 6 bài trên bảng xếp hạng (spec §3 câu 6). */
export const BOARD_EXERCISES = ["machine-press", "machine-ohp", "leg-press", "rdl", "lat-pulldown", "bb-curl"] as const;
export type BoardExercise = (typeof BOARD_EXERCISES)[number];
export const isBoardExercise = (id: string): id is BoardExercise => (BOARD_EXERCISES as readonly string[]).includes(id);

export interface SetRec {
  id: string;
  exId: string;
  date: string; // YYYY-MM-DD
  kg: number;
  reps: number;
}

export interface Best {
  kg: number;
  achievedAt: string; // ngày đầu tiên đạt mức kg này
}

/** PR = số kg lớn nhất; ngày đạt = lần đầu ghi được mức đó (spec §6). */
export function best(sets: SetRec[]): Best | null {
  let out: Best | null = null;
  for (const s of sets) {
    if (!out || s.kg > out.kg || (s.kg === out.kg && s.date < out.achievedAt)) out = { kg: s.kg, achievedAt: s.date };
  }
  return out;
}

/** Tháng theo giờ Việt Nam, dạng YYYY-MM. */
export function vnMonth(now = new Date()): string {
  const vn = new Date(now.getTime() + (7 * 60 + now.getTimezoneOffset()) * 60000);
  return `${vn.getFullYear()}-${String(vn.getMonth() + 1).padStart(2, "0")}`;
}

/** Ngày theo giờ máy người dùng, dạng YYYY-MM-DD. */
export function localDate(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export interface BoardEntry {
  uid: string;
  nickname: string;
  kg: number;
  achievedAt: string;
}

/** Xếp hạng: kg giảm dần; bằng kg thì ai đạt trước đứng trên. */
export function rank(rows: BoardEntry[]): BoardEntry[] {
  return [...rows].sort((a, b) => b.kg - a.kg || a.achievedAt.localeCompare(b.achievedAt));
}

/** Kiểm tra dữ liệu nhập (spec §6, AC-22). */
export function validateSet(kg: number, reps: number, date: string, today: string): string | null {
  if (!Number.isFinite(kg) || kg < 0 || kg > 500) return "Số kg từ 0 đến 500";
  if (Math.round(kg * 2) !== kg * 2) return "Số kg theo bước 0,5";
  if (!Number.isInteger(reps) || reps < 1 || reps > 100) return "Số rep từ 1 đến 100";
  if (date > today) return "Ngày tập không được ở tương lai";
  return null;
}

/** Biệt danh 2–24 ký tự sau khi bỏ khoảng trắng thừa (spec AC-10). */
export function cleanNickname(s: string): string {
  return s.trim().replace(/\s+/g, " ");
}
export function nicknameError(s: string): string | null {
  const n = cleanNickname(s);
  if (n.length < 2 || n.length > 24) return "Biệt danh cần từ 2 đến 24 ký tự";
  return null;
}
export const nicknameKey = (s: string) => cleanNickname(s).toLowerCase();
