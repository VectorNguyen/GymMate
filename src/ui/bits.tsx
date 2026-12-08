import { Link } from "react-router-dom";
import { ChevronLeft, X } from "lucide-react";
import type { ReactNode } from "react";
import { region, regionGroup } from "../data/muscles";
import type { Equip, Exercise, GroupId, RegionId } from "../data/types";

export const EQUIP_LABEL: Record<Equip, string> = { gym: "Phòng gym", dumbbell: "Tạ đơn", body: "Không dụng cụ" };
export const LEVEL_LABEL = ["", "Dễ", "Vừa", "Khó"] as const;

export const groupColor = (g: GroupId) => `var(--g-${g})`;
export const imgUrl = (img: string, n: 0 | 1 = 0) => `${import.meta.env.BASE_URL}ex/${img}_${n}.webp`;

export function Plate({ g, lg }: { g: GroupId; lg?: boolean }) {
  return <span className={lg ? "plate lg" : "plate"} style={{ ["--c" as string]: groupColor(g) }} aria-hidden />;
}

export function RegionTag({ r }: { r: RegionId }) {
  return <span className="tag"><Plate g={regionGroup(r)} /> {region(r).name}</span>;
}

/** Tên bài: tiếng Anh ở trên, tiếng Việt nhỏ ở dưới (AC-06). */
export function ExName({ ex, extra }: { ex: Exercise; extra?: ReactNode }) {
  return (
    <span className="exname">
      <b>{ex.en}</b>
      <span>{ex.vi}{extra ? <> · {extra}</> : null}</span>
    </span>
  );
}

export function Back({ to, children = "Quay lại" }: { to: string; children?: ReactNode }) {
  return <Link to={to} className="back"><ChevronLeft size={18} /> {children}</Link>;
}

export function ExRow({ ex, to, right, meta }: { ex: Exercise; to: string; right?: ReactNode; meta?: ReactNode }) {
  return (
    <Link to={to} className="ex">
      <img src={imgUrl(ex.img, 1)} alt="" loading="lazy" width={72} height={72} />
      <span className="stack" style={{ gap: 2 }}>
        <ExName ex={ex} />
        {meta && <span className="meta">{meta}</span>}
      </span>
      {right}
    </Link>
  );
}

export function Seg<T extends string | number>({ value, options, onChange, label }: {
  value: T; options: { v: T; l: string }[]; onChange: (v: T) => void; label: string;
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={String(o.v)} type="button" aria-pressed={o.v === value} onClick={() => onChange(o.v)}>{o.l}</button>
      ))}
    </div>
  );
}

export function Sheet({ onClose, title, children }: { onClose: () => void; title: string; children: ReactNode }) {
  return (
    <div className="scrim bottom" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Đóng" onClick={onClose}><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Dialog({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="scrim center">
      <div className="dialog" role="alertdialog" aria-label={title}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className="toggle" onClick={() => onChange(!on)} />;
}

export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.45 }} aria-hidden>
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

export function SkeletonRows({ n = 4, h = 72 }: { n?: number; h?: number }) {
  return (
    <div className="stack" aria-busy="true" aria-label="Đang tải">
      {Array.from({ length: n }, (_, i) => <div key={i} className="skel" style={{ height: h }} />)}
    </div>
  );
}

export function Empty({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      {icon}
      <h3>{title}</h3>
      {children}
    </div>
  );
}
