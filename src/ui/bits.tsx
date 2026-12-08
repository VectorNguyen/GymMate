import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { region, regionGroup } from "../data/muscles";
import type { Equip, Exercise, GroupId, RegionId } from "../data/types";
import { groupColor, imgUrl } from "../state";

export const EQUIP_LABEL: Record<Equip, string> = { gym: "Phòng gym", dumbbell: "Tạ đơn", body: "Không dụng cụ" };
export const LEVEL_LABEL = ["", "Dễ", "Vừa", "Khó"] as const;

export function Plate({ g, lg }: { g: GroupId; lg?: boolean }) {
  return <span className={lg ? "plate lg" : "plate"} style={{ ["--c" as string]: groupColor(g) }} aria-hidden />;
}

export function RegionTag({ r }: { r: RegionId }) {
  return (
    <span className="tag">
      <Plate g={regionGroup(r)} /> {region(r).name}
    </span>
  );
}

export function Back({ to, children = "Quay lại" }: { to: string; children?: ReactNode }) {
  return (
    <Link to={to} className="back">
      <ChevronLeft size={18} /> {children}
    </Link>
  );
}

export function ExRow({ ex, to, right, sub }: { ex: Exercise; to: string; right?: ReactNode; sub?: ReactNode }) {
  return (
    <Link to={to} className="ex">
      <img src={imgUrl(ex.img, 1)} alt="" loading="lazy" width={72} height={72} />
      <span>
        <b>{ex.vi}</b>
        <span className="muted small">{sub ?? ex.en}</span>
      </span>
      {right}
    </Link>
  );
}

export function Seg<T extends string | number>({
  value, options, onChange, label,
}: { value: T; options: { v: T; l: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={String(o.v)} type="button" aria-pressed={o.v === value} onClick={() => onChange(o.v)}>
          {o.l}
        </button>
      ))}
    </div>
  );
}

export function Sheet({ onClose, children, label }: { onClose: () => void; children: ReactNode; label: string }) {
  return (
    <div className="scrim" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label={label} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

/** Bỏ dấu tiếng Việt để tìm kiếm. */
export const fold = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
