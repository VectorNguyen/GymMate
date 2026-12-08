import type { RegionId } from "../data/types";
import { region } from "../data/muscles";
import { groupColor } from "../state";

type Shape =
  | { r: RegionId; t: "e"; cx: number; cy: number; rx: number; ry: number }
  | { r: RegionId; t: "r"; x: number; y: number; w: number; h: number; rx?: number }
  | { r: RegionId; t: "p"; d: string };

const pair = (r: RegionId, cx: number, cy: number, rx: number, ry: number): Shape[] => [
  { r, t: "e", cx, cy, rx, ry },
  { r, t: "e", cx: 160 - cx, cy, rx, ry },
];

const FRONT: Shape[] = [
  ...pair("delt-side", 33, 80, 7, 13),
  ...pair("delt-front", 45, 74, 11, 11),
  { r: "chest-upper", t: "r", x: 55, y: 66, w: 24, h: 12, rx: 6 },
  { r: "chest-upper", t: "r", x: 81, y: 66, w: 24, h: 12, rx: 6 },
  { r: "chest-mid", t: "r", x: 55, y: 79, w: 24, h: 13, rx: 3 },
  { r: "chest-mid", t: "r", x: 81, y: 79, w: 24, h: 13, rx: 3 },
  { r: "chest-lower", t: "r", x: 56, y: 93, w: 23, h: 10, rx: 5 },
  { r: "chest-lower", t: "r", x: 81, y: 93, w: 23, h: 10, rx: 5 },
  ...pair("biceps", 34, 112, 8, 19),
  ...pair("forearms", 29, 152, 7, 21),
  { r: "obliques", t: "r", x: 55, y: 110, w: 10, h: 54, rx: 5 },
  { r: "obliques", t: "r", x: 95, y: 110, w: 10, h: 54, rx: 5 },
  { r: "abs-upper", t: "r", x: 67, y: 108, w: 26, h: 28, rx: 6 },
  { r: "abs-lower", t: "r", x: 67, y: 138, w: 26, h: 32, rx: 6 },
  ...pair("hip-abd", 53, 188, 8, 14),
  ...pair("quads", 67, 230, 13, 38),
];

const BACK: Shape[] = [
  { r: "traps", t: "p", d: "M80 46 L100 66 L92 96 L80 104 L68 96 L60 66 Z" },
  ...pair("delt-rear", 45, 76, 11, 11),
  ...pair("triceps", 34, 112, 8, 19),
  ...pair("forearms", 29, 152, 7, 21),
  { r: "lats", t: "p", d: "M56 86 Q52 110 64 142 L74 140 L72 98 Z" },
  { r: "lats", t: "p", d: "M104 86 Q108 110 96 142 L86 140 L88 98 Z" },
  { r: "back-mid", t: "r", x: 72, y: 98, w: 16, h: 30, rx: 5 },
  { r: "back-lower", t: "r", x: 68, y: 132, w: 24, h: 34, rx: 6 },
  ...pair("glutes", 68, 190, 13, 16),
  ...pair("hams", 67, 240, 12, 32),
  ...pair("calves", 67, 300, 9, 22),
];

/** Bóng người phía sau (không bấm được). */
function Silhouette() {
  return (
    <g fill="var(--line)">
      <circle cx="80" cy="26" r="17" />
      <rect x="72" y="40" width="16" height="16" rx="4" />
      <rect x="47" y="58" width="66" height="120" rx="22" />
      <rect x="24" y="64" width="20" height="112" rx="10" />
      <rect x="116" y="64" width="20" height="112" rx="10" />
      <rect x="52" y="168" width="27" height="170" rx="12" />
      <rect x="81" y="168" width="27" height="170" rx="12" />
    </g>
  );
}

export function level(sets: number): 0 | 1 | 2 | 3 {
  if (sets <= 0) return 0;
  if (sets < 6) return 1;
  if (sets < 12) return 2;
  return 3;
}

export default function BodyMap({
  side, volume, selected, onPick,
}: { side: "front" | "back"; volume: Map<RegionId, number>; selected: RegionId | null; onPick: (r: RegionId) => void }) {
  const shapes = side === "front" ? FRONT : BACK;
  return (
    <svg viewBox="0 0 160 345" role="group" aria-label={side === "front" ? "Mặt trước" : "Mặt sau"} style={{ width: "100%", height: "auto", display: "block" }}>
      <Silhouette />
      {shapes.map((s, i) => {
        const v = volume.get(s.r) ?? 0;
        const lv = level(v);
        const color = groupColor(region(s.r).group);
        const fill = `color-mix(in srgb, ${color} ${[10, 40, 70, 100][lv]}%, var(--bg))`;
        const props = {
          fill,
          stroke: selected === s.r ? "var(--ink)" : `color-mix(in srgb, ${color} 45%, var(--bg))`,
          strokeWidth: selected === s.r ? 2.2 : 0.8,
          style: { cursor: "pointer" },
          onClick: () => onPick(s.r),
          role: "button",
          tabIndex: 0,
          "aria-label": `${region(s.r).name}: ${v ? `${Math.round(v)} set tuần này` : "chưa tập tuần này"}`,
          onKeyDown: (e: React.KeyboardEvent) => (e.key === "Enter" || e.key === " ") && onPick(s.r),
        };
        if (s.t === "e") return <ellipse key={i} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} {...props} />;
        if (s.t === "r") return <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx ?? 0} {...props} />;
        return <path key={i} d={s.d} {...props} />;
      })}
    </svg>
  );
}
