import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Check, Plus, Timer, X } from "lucide-react";
import { fmtKg, lastFor, recordSession, sessionOn, suggest, today, type SetLog } from "../lib/log";
import type { PlanItem } from "../lib/plan";
import { imgUrl, useApp } from "../state";
import { Back } from "../ui/bits";
import "./workout.css";

interface Row { kg: string; reps: string; done: boolean }

export default function WorkoutScreen() {
  const { i } = useParams();
  const { plan } = useApp();
  const [rest, setRest] = useState<{ end: number; total: number } | null>(null);
  const day = plan.days[Number(i)];
  if (!day || !day.name) return <Navigate to="/" replace />;

  const date = today();
  return (
    <main className="page">
      <Back to={`/ngay/${day.index}`}>{day.label}</Back>
      <header className="stack" style={{ gap: 6 }}>
        <p className="muted">Tập hôm nay · {date.split("-").reverse().join("/")}</p>
        <h1>{day.name}</h1>
        <p className="muted small">Nhập kg và số rep rồi bấm ✓ — đồng hồ nghỉ tự chạy. Số liệu lưu ngay trên máy.</p>
      </header>
      {day.items.map((it, n) => (
        <ExerciseLog key={it.key + date} it={it} n={n + 1} date={date} onRest={(s) => s > 0 && setRest({ end: Date.now() + s * 1000, total: s })} />
      ))}
      <Link to="/co-the" className="btn soft">Xong buổi — xem cơ đã tập tuần này</Link>
      {rest && <RestTimer end={rest.end} total={rest.total} onAdd={() => setRest({ ...rest, end: rest.end + 30000, total: rest.total + 30 })} onClose={() => setRest(null)} />}
    </main>
  );
}

function ExerciseLog({ it, n, date, onRest }: { it: PlanItem; n: number; date: string; onRest: (s: number) => void }) {
  const { store, setStore } = useApp();
  const cardio = it.ex.region === "cardio";
  const timed = /giây|phút/.test(it.dose.reps);
  const last = lastFor(store, it.ex.id, date);
  const hint = cardio ? null : suggest(last, it.dose.reps);
  const count = Math.max(1, parseInt(it.dose.sets, 10) || 3);

  const [rows, setRows] = useState<Row[]>(() => {
    const done = sessionOn(store, it.ex.id, date);
    if (done) return done.sets.map((s) => ({ kg: s.kg ? fmtKg(s.kg) : "", reps: String(s.reps), done: true }))
      .concat(Array.from({ length: Math.max(0, count - done.sets.length) }, () => ({ kg: "", reps: "", done: false })));
    return Array.from({ length: count }, (_, k) => ({ kg: last?.sets[k]?.kg ? fmtKg(last.sets[k].kg!) : "", reps: "", done: false }));
  });

  const persist = (next: Row[]) => {
    const sets: SetLog[] = next.filter((r) => r.done).map((r) => ({
      kg: r.kg.trim() ? Number(r.kg.replace(",", ".")) || null : null,
      reps: Number(r.reps) || 0,
    }));
    setStore((s) => recordSession(s, date, it.ex.id, sets));
  };

  const edit = (k: number, patch: Partial<Row>) => setRows((rs) => rs.map((r, j) => (j === k ? { ...r, ...patch } : r)));
  const tick = (k: number) => {
    const r = rows[k];
    let next: Row[];
    if (r.done) next = rows.map((x, j) => (j === k ? { ...x, done: false } : x));
    else {
      const reps = r.reps || (timed || cardio ? String(parseInt(it.dose.reps, 10) || 1) : "");
      if (!reps) return;
      next = rows.map((x, j) => (j === k ? { ...x, reps, done: true } : x));
      if (next.some((x) => !x.done)) onRest(it.dose.rest);
    }
    setRows(next);
    persist(next);
  };

  const unit = cardio ? "phút" : timed ? "giây" : "rep";
  return (
    <section className="wcard" aria-label={it.ex.vi}>
      <Link to={`/bai/${it.ex.id}`} className="whead">
        <img src={imgUrl(it.ex.img, 1)} alt="" width={56} height={56} />
        <span>
          <span className="muted small">Bài {n}</span>
          <b>{it.ex.vi}</b>
          <span className="small">{it.dose.sets === "1" ? it.dose.reps : `${it.dose.sets} set × ${it.dose.reps}`}{it.dose.rest ? ` · nghỉ ${it.dose.rest}s` : ""}</span>
        </span>
      </Link>
      {last && !cardio && (
        <p className="small muted">Lần trước ({last.date.split("-").reverse().slice(0, 2).join("/")}): {last.sets.map((s) => (s.kg ? `${fmtKg(s.kg)}kg×${s.reps}` : s.reps)).join(" · ")}</p>
      )}
      {hint && <p className="small hint">↗ {hint}</p>}
      <div className={cardio ? "sets c3" : "sets"}>
        <span className="small muted">Set</span>
        {!cardio && <span className="small muted">kg</span>}
        <span className="small muted">{unit}</span>
        <span />
        {rows.map((r, k) => (
          <SetRow key={k} k={k} r={r} cardio={cardio} unit={unit} onEdit={edit} onTick={tick} />
        ))}
      </div>
      {!cardio && (
        <button type="button" className="btn soft sm" style={{ justifySelf: "start" }} onClick={() => setRows((rs) => [...rs, { kg: rs.at(-1)?.kg ?? "", reps: "", done: false }])}>
          <Plus size={16} /> Thêm set
        </button>
      )}
    </section>
  );
}

function SetRow({ k, r, cardio, unit, onEdit, onTick }: {
  k: number; r: Row; cardio: boolean; unit: string;
  onEdit: (k: number, p: Partial<Row>) => void; onTick: (k: number) => void;
}) {
  return (
    <>
      <span className="setn">{k + 1}</span>
      {!cardio && (
        <input className="num" inputMode="decimal" aria-label={`Set ${k + 1} kg`} placeholder="—" value={r.kg} disabled={r.done}
          onChange={(e) => onEdit(k, { kg: e.target.value.replace(/[^\d.,]/g, "") })} />
      )}
      <input className="num" inputMode="numeric" aria-label={`Set ${k + 1} số ${unit}`} placeholder="0" value={r.reps} disabled={r.done}
        onChange={(e) => onEdit(k, { reps: e.target.value.replace(/\D/g, "") })} />
      <button type="button" className={`tick${r.done ? " on" : ""}`} aria-pressed={r.done} aria-label={r.done ? `Bỏ đánh dấu set ${k + 1}` : `Xong set ${k + 1}`} onClick={() => onTick(k)}>
        <Check size={22} />
      </button>
    </>
  );
}

function RestTimer({ end, total, onAdd, onClose }: { end: number; total: number; onAdd: () => void; onClose: () => void }) {
  const [now, setNow] = useState(Date.now());
  const rang = useRef(false);
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(t);
  }, []);
  const left = Math.max(0, Math.ceil((end - now) / 1000));
  useEffect(() => {
    if (left > 0) { rang.current = false; return; }
    if (rang.current) return;
    rang.current = true;
    try { navigator.vibrate?.([200, 100, 200]); } catch { /* không hỗ trợ */ }
    beep();
  }, [left]);
  const pct = Math.min(100, ((total - left) / total) * 100);
  return (
    <div className="resttimer" role="timer" aria-live="off">
      <div className="restbar" style={{ width: `${pct}%` }} />
      <Timer size={20} />
      <span className="restt">{left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "Vào set tiếp!"}</span>
      <button type="button" className="btn sm soft" onClick={onAdd}>+30s</button>
      <button type="button" className="btn sm soft" aria-label="Tắt đồng hồ" onClick={onClose}><X size={18} /></button>
    </div>
  );
}

function beep() {
  try {
    const A = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new A();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = 880;
    g.gain.value = 0.15;
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.35);
  } catch { /* bỏ qua */ }
}
