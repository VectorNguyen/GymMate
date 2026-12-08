import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { REGIONS, region } from "../data/muscles";
import type { RegionId } from "../data/types";
import { regionVolume } from "../lib/log";
import { useApp } from "../state";
import BodyMap from "../ui/BodyMap";
import { Plate } from "../ui/bits";

export default function BodyScreen() {
  const { store } = useApp();
  const vol = useMemo(() => regionVolume(store, 7), [store]);
  const [sel, setSel] = useState<RegionId | null>(null);
  const trained = REGIONS.filter((r) => (vol.get(r.id) ?? 0) > 0).sort((a, b) => (vol.get(b.id) ?? 0) - (vol.get(a.id) ?? 0));
  const missing = REGIONS.filter((r) => r.id !== "cardio" && !vol.get(r.id));

  return (
    <main className="page">
      <header className="stack" style={{ gap: 6 }}>
        <h1>Bản đồ cơ thể</h1>
        <p className="muted">Bấm vào một cơ để xem bài tập. Màu càng đậm là tuần này (7 ngày gần nhất) tập càng nhiều set.</p>
      </header>

      <div className="card" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: 12, background: "var(--surface)" }}>
        <figure style={{ margin: 0 }}>
          <BodyMap side="front" volume={vol} selected={sel} onPick={setSel} />
          <figcaption className="small muted" style={{ textAlign: "center" }}>Mặt trước</figcaption>
        </figure>
        <figure style={{ margin: 0 }}>
          <BodyMap side="back" volume={vol} selected={sel} onPick={setSel} />
          <figcaption className="small muted" style={{ textAlign: "center" }}>Mặt sau</figcaption>
        </figure>
      </div>

      <div className="row wrap small muted" style={{ gap: 14 }} aria-label="Chú thích">
        <span className="row" style={{ gap: 6 }}><Swatch p={0} /> chưa tập</span>
        <span className="row" style={{ gap: 6 }}><Swatch p={40} /> 1–5 set</span>
        <span className="row" style={{ gap: 6 }}><Swatch p={70} /> 6–11 set</span>
        <span className="row" style={{ gap: 6 }}><Swatch p={100} /> 12+ set</span>
      </div>

      {sel && (
        <section className="card stack" aria-live="polite">
          <h2 className="row" style={{ gap: 10 }}><Plate g={region(sel).group} lg /> {region(sel).name}</h2>
          <p className="muted">{region(sel).hint}</p>
          <p>{vol.get(sel) ? `Tuần này: ${Math.round(vol.get(sel)!)} set.` : "Tuần này chưa tập."}</p>
          <Link to={`/bai-tap?r=${sel}`} className="btn">Xem bài tập {region(sel).name.toLowerCase()}</Link>
        </section>
      )}

      {trained.length > 0 ? (
        <section className="stack">
          <h2>Tuần này đã tập</h2>
          {trained.map((r) => (
            <div key={r.id} className="row spread">
              <span className="tag"><Plate g={r.group} /> {r.name}</span>
              <b>{Math.round(vol.get(r.id)!)} set</b>
            </div>
          ))}
          {missing.length > 0 && <p className="muted small">Chưa tập: {missing.map((r) => r.name).join(", ")}.</p>}
          <p className="muted small">Người mới: mỗi nhóm cơ khoảng 6–12 set mỗi tuần là đủ để tiến bộ.</p>
        </section>
      ) : (
        <div className="card stack">
          <b>Chưa có buổi tập nào trong 7 ngày qua.</b>
          <p className="muted small">Vào Lịch → chọn ngày → “Bắt đầu tập buổi này”, tích từng set, bản đồ sẽ tự tô màu.</p>
          <Link to="/" className="btn soft">Mở lịch tập</Link>
        </div>
      )}
    </main>
  );
}

function Swatch({ p }: { p: number }) {
  return (
    <span style={{
      width: 16, height: 16, borderRadius: 4, display: "inline-block",
      border: "1px solid var(--line)",
      background: `color-mix(in srgb, var(--g-chest) ${p || 10}%, var(--bg))`,
    }} />
  );
}
