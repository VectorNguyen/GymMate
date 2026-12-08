/**
 * DỮ LIỆU MẪU CHỈ DÙNG CHO PHASE 2 (duyệt giao diện).
 * Phase 5 thay toàn bộ file này bằng dữ liệu thật từ cloud — không import file này ngoài màn hình xem trước.
 */
import { useSearchParams } from "react-router-dom";

/** Trạng thái giao diện để duyệt: ?s=loading | empty | error | offline | ... */
export function useUiState<T extends string>(allowed: readonly T[]): T | "default" {
  const [sp] = useSearchParams();
  const s = sp.get("s") as T | null;
  return s && allowed.includes(s) ? s : "default";
}

export const SAMPLE_USER = { nickname: "Vector", showOnBoard: true, rank: 12, best: 45 };

/** 6 bài trên bảng xếp hạng (spec §3 câu 6) → id trong thư viện */
export const BOARD_EXERCISES = ["machine-press", "machine-ohp", "leg-press", "rdl", "lat-pulldown", "bb-curl"] as const;

export interface BoardRow { nickname: string; kg: number }

export const SAMPLE_BOARD: Record<string, BoardRow[]> = {
  "machine-press": [
    { nickname: "Minh Trần", kg: 80 },
    { nickname: "Khoa Nguyễn", kg: 72.5 },
    { nickname: "Huy Lê", kg: 65 },
    { nickname: "Tuấn Phạm", kg: 60 },
    { nickname: "Đạt Võ", kg: 57.5 },
  ],
  "machine-ohp": [
    { nickname: "Khoa Nguyễn", kg: 50 },
    { nickname: "Minh Trần", kg: 45 },
    { nickname: "Vy Hoàng", kg: 30 },
  ],
  "leg-press": [
    { nickname: "Vy Hoàng", kg: 180 },
    { nickname: "Huy Lê", kg: 170 },
    { nickname: "Tuấn Phạm", kg: 160 },
    { nickname: "Ngọc Anh", kg: 140 },
    { nickname: "Minh Trần", kg: 135 },
  ],
  rdl: [],
  "lat-pulldown": [
    { nickname: "Minh Trần", kg: 70 },
    { nickname: "Đạt Võ", kg: 62.5 },
    { nickname: "Khoa Nguyễn", kg: 60 },
    { nickname: "Ngọc Anh", kg: 40 },
    { nickname: "Vy Hoàng", kg: 37.5 },
  ],
  "bb-curl": [
    { nickname: "Huy Lê", kg: 40 },
    { nickname: "Minh Trần", kg: 35 },
  ],
};

export interface SampleSet { id: string; kg: number; reps: number }
export interface SampleLog { exId: string; sets: SampleSet[] }
export interface SampleDay { date: string; logs: SampleLog[] }

export const SAMPLE_JOURNAL: SampleDay[] = [
  {
    date: "2026-12-05",
    logs: [
      { exId: "lat-pulldown", sets: [{ id: "a1", kg: 40, reps: 12 }, { id: "a2", kg: 40, reps: 11 }, { id: "a3", kg: 40, reps: 10 }] },
      { exId: "machine-press", sets: [{ id: "b1", kg: 35, reps: 12 }, { id: "b2", kg: 35, reps: 10 }] },
    ],
  },
  {
    date: "2026-12-02",
    logs: [
      { exId: "leg-press", sets: [{ id: "c1", kg: 100, reps: 12 }, { id: "c2", kg: 110, reps: 10 }] },
      { exId: "rdl", sets: [{ id: "d1", kg: 30, reps: 12 }] },
    ],
  },
];

/** "Lần trước" cho màn Tập hôm nay */
export const SAMPLE_LAST: Record<string, { date: string; sets: { kg: number; reps: number }[] }> = {
  "lat-pulldown": { date: "2026-12-05", sets: [{ kg: 40, reps: 12 }, { kg: 40, reps: 12 }, { kg: 40, reps: 12 }, { kg: 40, reps: 12 }] },
  "machine-press": { date: "2026-12-05", sets: [{ kg: 35, reps: 12 }, { kg: 35, reps: 10 }] },
};
