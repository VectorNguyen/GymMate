import type { Group, GroupId, Region, RegionId } from "./types";

export const GROUPS: Group[] = [
  { id: "chest", name: "Ngực", regions: ["chest-upper", "chest-mid", "chest-lower"] },
  { id: "back", name: "Lưng", regions: ["lats", "back-mid", "back-lower", "traps"] },
  { id: "shoulders", name: "Vai", regions: ["delt-front", "delt-side", "delt-rear"] },
  { id: "arms", name: "Tay", regions: ["biceps", "triceps", "forearms"] },
  { id: "legs", name: "Chân & Mông", regions: ["glutes", "hip-abd", "quads", "hams", "calves"] },
  { id: "core", name: "Bụng", regions: ["abs-upper", "abs-lower", "obliques"] },
  { id: "cardio", name: "Cardio", regions: ["cardio"] },
];

export const REGIONS: Region[] = [
  { id: "chest-upper", group: "chest", name: "Ngực trên", hint: "Phần sát xương đòn — làm ngực đầy, nhìn rõ khi mặc áo." },
  { id: "chest-mid", group: "chest", name: "Ngực giữa", hint: "Khối lớn nhất của ngực — các bài đẩy, ép ngang." },
  { id: "chest-lower", group: "chest", name: "Ngực dưới", hint: "Đường viền dưới của ngực — bài đẩy/ép từ trên xuống." },
  { id: "lats", group: "back", name: "Xô", hint: "Hai bên sườn lưng — tạo dáng chữ V, lưng rộng thì eo nhìn nhỏ lại." },
  { id: "back-mid", group: "back", name: "Lưng giữa", hint: "Giữa hai bả vai — làm lưng dày, giúp đứng thẳng, bớt gù." },
  { id: "back-lower", group: "back", name: "Lưng dưới", hint: "Dọc cột sống thắt lưng — giữ lưng khoẻ khi bê vác, squat, deadlift." },
  { id: "traps", group: "back", name: "Cầu vai (trap)", hint: "Từ cổ xuống vai — làm vai cổ dày hơn." },
  { id: "delt-front", group: "shoulders", name: "Vai trước", hint: "Đã được tập nhiều qua bài đẩy ngực — không cần quá nhiều bài riêng." },
  { id: "delt-side", group: "shoulders", name: "Vai giữa", hint: "Làm vai rộng ngang — bài dang tạ sang hai bên." },
  { id: "delt-rear", group: "shoulders", name: "Vai sau", hint: "Hay bị bỏ quên — giúp vai tròn đều, bớt so vai, tốt cho khớp vai." },
  { id: "biceps", group: "arms", name: "Tay trước", hint: "Bắp tay trước — các bài cuốn (curl)." },
  { id: "triceps", group: "arms", name: "Tay sau", hint: "Chiếm khoảng 2/3 bắp tay — với nữ giúp tay thon, bớt 'mỡ cánh dơi'." },
  { id: "forearms", group: "arms", name: "Cẳng tay", hint: "Giúp cầm nắm chắc hơn khi kéo nặng." },
  { id: "glutes", group: "legs", name: "Mông", hint: "Nhóm cơ lớn nhất cơ thể — bài đẩy hông, gập hông." },
  { id: "hip-abd", group: "legs", name: "Mông ngoài (hông)", hint: "Mặt ngoài hông — làm hông đầy, eo nhìn thon hơn." },
  { id: "quads", group: "legs", name: "Đùi trước", hint: "Các bài squat, đạp đùi, đá đùi." },
  { id: "hams", group: "legs", name: "Đùi sau", hint: "Mặt sau đùi — RDL, móc đùi. Giúp đầu gối khoẻ, ít chấn thương." },
  { id: "calves", group: "legs", name: "Bắp chân", hint: "Nhón gót — tập nhiều rep." },
  { id: "abs-upper", group: "core", name: "Bụng trên", hint: "Các bài gập bụng (cuộn thân trên)." },
  { id: "abs-lower", group: "core", name: "Bụng dưới", hint: "Các bài nâng chân, cuộn hông." },
  { id: "obliques", group: "core", name: "Liên sườn", hint: "Hai bên hông bụng — bài xoay, nghiêng thân." },
  { id: "cardio", group: "cardio", name: "Cardio", hint: "Tim mạch, đốt năng lượng — tốt nhất làm ngay sau buổi tạ." },
];

const byId = new Map(REGIONS.map((r) => [r.id, r]));
export const region = (id: RegionId): Region => byId.get(id)!;
export const group = (id: GroupId): Group => GROUPS.find((g) => g.id === id)!;
export const regionGroup = (id: RegionId): GroupId => region(id).group;
