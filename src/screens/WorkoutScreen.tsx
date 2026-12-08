import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { AlertCircle, Check, Plus, Timer, WifiOff, X } from "lucide-react";
import type { PlanItem } from "../lib/plan";
import { fmtDate, fmtKg, suggest } from "../lib/format";
import { useApp } from "../state";
import { Back, ExName, imgUrl } from "../ui/bits";
import { SAMPLE_LAST, useUiState } from "../preview/fixtures";
import LoginSheet from "./LoginSheet";
import "./workout.css";

type UiState = "offline" | "save-error" | "login" | "default";
interface Row { kg: string; reps: string; done: boolean; failed?: boolean }

export default function WorkoutScreen() {
  const { i } = useParams();
  const { plan } = useApp();
  const ui = useUiState(["offline", "save-error", "login"] as const) as UiState;
  const [rest, setRest] = useState<{ end: number; total: number } | null>(null);
  const day = plan.days[Number(i)];
  if (!day || !day.name) return <Navigate to="/" replace />;

  return (
    <main className="page">
      {ui === "offline" && (
        <div className="banner danger" role="alert"><WifiOff size={18} /> Chưa có mạng — chưa lưu được</div>
      )}
      <Back to={`/ngay/${day.index}`}>{day.label}</Back>
      <header className="stack" style={{ gap: 6 }}>
        <p className="muted small">Tập hôm nay · {new Date().toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" })}</p>
        <h1>{day.name}</h1>
        <p className="muted small">{ui === "offline" ? "Kết nối lại mạng để lưu các set đã tập." : "Nhập kg và số rep, chạm ✓ để lưu từng set."}</p>
      </header>
      {day.items.map((it, n) => (
        <ExerciseLog key={it.key} it={it} n={n + 1} ui={ui} onRest={(s) => s > 0 && setRest({ end: Date.now() + s * 1000, total: s })} />
      ))}
      <Link to="/nhat-ky" className="btn soft">Xong buổi — xem nhật ký</Link>
      {rest && <RestTimer end={rest.end} total={rest.total} onAdd={() => setRest({ ...rest, end: rest.end + 30000, total: rest.total + 30 })} onClose={() => setRest(null)} />}
      {ui === "login" && <LoginSheet />}
    </main>
  );
}

function ExerciseLog({ it, n, ui, onRest }: { it: PlanItem; n: number; ui: UiState; onRest: (s: number) => void }) {
  const cardio = it.ex.region === "cardio";
  const timed = /giây|phút/.test(it.dose.reps);
  const last = SAMPLE_LAST[it.ex.id];
  const hint = cardio ? null : suggest(last?.sets, it.dose.reps);
  const count = Math.max(1, parseInt(it.dose.sets, 10) || 3);
  const [rows, setRows] = useState<Row[]>(() => {
    const base = Array.from({ length: count }, (_, k): Row => ({ kg: last?.sets[k] ? fmtKg(last.sets[k].kg) : "", reps: "", done: false }));
    if (n === 1 && ui === "save-error" && base.length > 1) {
      base[0] = { kg: base[0].kg || "40", reps: "12", done: true };
      base[1] = { kg: base[1].kg || "40", reps: "10", done: false, failed: true };
    }
    return base;
  });
  const offline = ui === "offline";
  const unit = cardio ? "phút" : timed ? "giây" : "rep";

  const edit = (k: number, p: Partial<Row>) => setRows((rs) => rs.map((r, j) => (j === k ? { ...r, ...p, failed: false } : r)));
  const tick = (k: number) => {
    const r = rows[k];
    const reps = r.reps || (timed || cardio ? String(parseInt(it.dose.reps, 10) || 1) : "");
    if (!r.done && !reps) return;
    const next = rows.map((x, j) => (j === k ? { ...x, reps, done: !x.done, failed: false } : x));
    setRows(next);
    if (!r.done && next.some((x) => !x.done)) onRest(it.dose.rest);
  };

  return (
    <section className="wcard" aria-label={it.ex.en}>
      <Link to={`/bai/${it.ex.id}`} className="whead">
        <img src={imgUrl(it.ex.img, 1)} alt="" width={56} height={56} />
        <span className="stack" style={{ gap: 2 }}>
          <span className="muted tiny">Bài {n}</span>
          <ExName ex={it.ex} />
          <span className="small">{it.dose.sets === "1" ? it.dose.reps : `${it.dose.sets} set × ${it.dose.reps}`}{it.dose.rest ? ` · nghỉ ${it.dose.rest}s` : ""}</span>
        </span>
      </Link>
      {last && !cardio && (
        <p className="small muted">Lần trước ({fmtDate(last.date).slice(0, 5)}): {last.sets.map((s) => `${fmtKg(s.kg)}kg×${s.reps}`).join(" · ")}</p>
      )}
      {hint && !offline && <p className="hint">↗ {hint}</p>}
      <div className={cardio ? "sets c3" : "sets"}>
        <span className="tiny muted">Set</span>
        {!cardio && <span className="tiny muted">kg</span>}
        <span className="tiny muted">{unit}</span>
        <span className="tiny muted" style={{ textAlign: "center" }}>✓</span>
        {rows.map((r, k) => (
          <SetRow key={k} k={k} r={r} cardio={cardio} unit={unit} disabled={offline} onEdit={edit} onTick={tick} />
        ))}
      </div>
      {rows.some((r) => r.failed) && (
        <div className="banner soft" role="alert">
          <AlertCircle size={16} /> Lưu thất bại
          <button type="button" className="btn text sm" style={{ marginLeft: "auto", color: "inherit" }} onClick={() => setRows((rs) => rs.map((r) => (r.failed ? { ...r, failed: false, done: true } : r)))}>Thử lại</button>
        </div>
      )}
      {!cardio && (
        <button type="button" className="btn text sm" style={{ justifySelf: "start" }} disabled={offline}
          onClick={() => setRows((rs) => [...rs, { kg: rs.at(-1)?.kg ?? "", reps: "", done: false }])}>
          <Plus size={16} /> Thêm set
        </button>
      )}
      {!cardio && <p className="tiny muted">Tạ nặng: giữ đúng tư thế, nhờ người đỡ.</p>}
    </section>
  );
}

function SetRow({ k, r, cardio, unit, disabled, onEdit, onTick }: {
  k: number; r: Row; cardio: boolean; unit: string; disabled: boolean;
  onEdit: (k: number, p: Partial<Row>) => void; onTick: (k: number) => void;
}) {
  return (
    <>
      <span className="setn">{k + 1}</span>
      {!cardio && (
        <input className="num-in" inputMode="decimal" aria-label={`Set ${k + 1} kg`} placeholder="—" value={r.kg} disabled={r.done}
          aria-invalid={r.failed || undefined} onChange={(e) => onEdit(k, { kg: e.target.value.replace(/[^\d.,]/g, "").replace(".", ",") })} />
      )}
      <input className="num-in" inputMode="numeric" aria-label={`Set ${k + 1} số ${unit}`} placeholder="0" value={r.reps} disabled={r.done}
        aria-invalid={r.failed || undefined} onChange={(e) => onEdit(k, { reps: e.target.value.replace(/\D/g, "") })} />
      <button type="button" className={`tick${r.done ? " on" : ""}${r.failed ? " fail" : ""}`} aria-pressed={r.done} disabled={disabled}
        aria-label={r.done ? `Bỏ đánh dấu set ${k + 1}` : `Xong set ${k + 1}`} onClick={() => onTick(k)}>
        {r.failed ? <AlertCircle size={22} /> : <Check size={22} />}
      </button>
    </>
  );
}

function RestTimer({ end, total, onAdd, onClose }: { end: number; total: number; onAdd: () => void; onClose: () => void }) {
  const [now, setNow] = useState(() => Date.now());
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
  }, [left]);
  return (
    <div className="resttimer" role="timer">
      <div className="restbar" style={{ width: `${Math.min(100, ((total - left) / total) * 100)}%` }} />
      <Timer size={20} />
      <span className="restt">{left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "Vào set tiếp!"}</span>
      <button type="button" className="btn sm soft" onClick={onAdd}>+30s</button>
      <button type="button" className="btn sm soft" aria-label="Tắt đồng hồ" onClick={onClose}><X size={18} /></button>
    </div>
  );
}
