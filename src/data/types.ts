export type Equip = "gym" | "dumbbell" | "body";

export type GroupId = "chest" | "back" | "shoulders" | "arms" | "legs" | "core" | "cardio";

export type RegionId =
  | "chest-upper" | "chest-mid" | "chest-lower"
  | "lats" | "back-mid" | "back-lower" | "traps"
  | "delt-front" | "delt-side" | "delt-rear"
  | "biceps" | "triceps" | "forearms"
  | "quads" | "hams" | "glutes" | "hip-abd" | "calves"
  | "abs-upper" | "abs-lower" | "obliques"
  | "cardio";

export interface Group {
  id: GroupId;
  name: string;
  regions: RegionId[];
}

export interface Region {
  id: RegionId;
  group: GroupId;
  name: string;
  hint: string;
}

export interface Exercise {
  id: string;
  vi: string;
  en: string;
  /** tên gọi khác, tên lóng — dùng để tìm kiếm */
  aka?: string[];
  region: RegionId;
  secondary?: RegionId[];
  equip: Equip;
  /** 1 dễ · 2 vừa · 3 khó (nên có người kèm lúc đầu) */
  level: 1 | 2 | 3;
  /** bài nhiều khớp, nặng — xếp đầu buổi */
  compound?: boolean;
  /** thư mục ảnh trong public/ex (lấy từ free-exercise-db) */
  img: string;
  steps: string[];
  tips: string[];
  mistakes: string[];
}

export type Goal = "muscle" | "tone";
export type Focus = "balanced" | "upper" | "lower";

export interface Choices {
  days: 2 | 3 | 4 | 5 | 6;
  focus: Focus;
  goal: Goal;
  equip: Equip;
}
