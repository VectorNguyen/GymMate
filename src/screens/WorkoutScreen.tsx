import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { AlertCircle, Check, Loader2, Plus, Timer, WifiOff, X } from "lucide-react";
import type { PlanItem } from "../lib/plan";
import { fmtDate, fmtKg, suggest } from "../lib/format";
import { localDate, validateSet, type SetRec } from "../lib/pr";
import { OfflineError, saveSet, deleteSet, setsFor, type Profile } from "../data/api";
import { useOnline, useSession } from "../data/session";
import { useApp } from "../state";
import { Back, ExName, imgUrl } from "../ui/bits";
import LoginSheet from "./LoginSheet";
import "./workout.css";

interface Row { id: string; kg: string; reps: string; state: "idle" | "saving" | "done" | "failed"; error?: string }

const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

export default function WorkoutScreen() {
  const { i } = useParams();
  const { plan } = useApp();
  const { configured, ready, user, profile } = useSession();
  const online = useOnline();
  const nav = useNavigate();
  const [rest, setRest] = useState<{ end: number; total: number } | null>(null);
  const day = plan.days[Number(i)];
  if (!day || !day.name) return <Navigate to="/" replace />;
  if (ready && user && !profile) return <Navigate to={`/biet-danh?next=${encodeURIComponent(`/tap/${day.index}`)}`} replace />;

  const date = localDate();
  const canLog = !!(user && profile);

  return (
    <main className="page">
      {!online && <div className="banner danger" role="alert"><WifiOff size={18} /> Chưa có mạng — chưa lưu được</div>}
      <Back to={`/ngay/${day.index}`}>{day.label}</Back>
      <header className="stack" style={{ gap: 6 }}>
        <p className="muted small">Tập hôm nay · {fmtDate(date)}</p>
        <h1>{day.name}</h1>
        <p className="muted small">{online ? "Nhập kg và số rep, chạm ✓ để lưu từng set." : "Kết nối lại mạng để lưu các set đã tập."}</p>
      </header>
      {canLog && day.items.map((it, n) => (
        <ExerciseLog key={it.key} it={it} n={n + 1} date={date} uid={user!.uid} profile={profile!} online={online}
          onRest={(s) => s > 0 && setRest({ end: Date.now() + s * 1000, total: s })} />
      ))}
      {canLog && <Link to="/nhat-ky" className="btn soft">Xong buổi — xem nhật ký</Link>}
      {rest && <RestTimer end={rest.end} total={rest.total} onAdd={() => setRest({ ...rest, end: rest.end + 30000, total: rest.total + 30 })} onClose={() => setRest(null)} />}
      {ready && !user && <LoginSheet next={`/tap/${day.index}`} onClose={() => nav(`/ngay/${day.index}`)} />}
      {!configured && <p className="banner soft"><AlertCircle size={16} /> Web chưa nối máy chủ — chưa ghi tạ được.</p>}
    </main>
  );
}

function ExerciseLog({ it, n, date, uid, profile, online, onRest }: {
  it: PlanItem; n: number; date: string; uid: string; profile: Profile; online: boolean; onRest: (s: number) => void;
}) {
  const cardio = it.ex.region === "cardio";
  const timed = /giây|phút/.test(it.dose.reps);
  const count = Math.max(1, parseInt(it.dose.sets, 10) || 3);
  const [last, setLast] = useState<SetRec[] | null>(null);
  const [rows, setRows] = useState<Row[]>(() => Array.from({ length: count }, () => ({ id: newId(), kg: "", reps: "", state: "idle" })));
  const [loadErr, setLoadErr] = useState(false);

  // Lần trước + set đã ghi hôm nay (AC-15)
  useEffect(() => {
    let alive = true;
    setsFor(uid, it.ex.id).then((all) => {
      if (!alive) return;
      const todays = all.filter((s) => s.date === date).reverse();
      const prevDate = all.find((s) => s.date < date)?.date;
      const prev = prevDate ? all.filter((s) => s.date === prevDate).reverse() : [];
      setLast(prev);
      setRows((rs) => {
        const done = todays.map((s): Row => ({ id: s.id, kg: s.kg ? fmtKg(s.kg) : "", reps: String(s.reps), state: "done" }));
        const fresh = rs.filter((r) => r.state === "idle").slice(0, Math.max(0, count - done.length))
          .map((r, k) => ({ ...r, kg: r.kg || (prev[done.length + k]?.kg ? fmtKg(prev[done.length + k].kg) : "") }));
        return [...done, ...fresh];
      });
    }).catch(() => alive && setLoadErr(true));
    return () => { alive = false; };
  }, [uid, it.ex.id, date, count]);

  const hint = cardio ? null : suggest(last ?? undefined, it.dose.reps);
  const unit = cardio ? "phút" : timed ? "giây" : "rep";
  const edit = (k: number, p: Partial<Row>) => setRows((rs) => rs.map((r, j) => (j === k ? { ...r, ...p, state: r.state === "failed" ? "idle" : r.state, error: undefined } : r)));

  async function tick(k: number) {
    const r = rows[k];
    if (r.state === "saving") return;
    if (r.state === "done") {
      // bỏ đánh dấu = xoá set đã lưu
      setRows((rs) => rs.map((x, j) => (j === k ? { ...x, state: "saving" } : x)));
      try {
        await deleteSet(uid, { id: r.id, exId: it.ex.id, date, kg: 0, reps: 1 }, profile);
        setRows((rs) => rs.map((x, j) => (j === k ? { ...x, state: "idle" } : x)));
      } catch {
        setRows((rs) => rs.map((x, j) => (j === k ? { ...x, state: "done" } : x)));
      }
      return;
    }
    const reps = Number(r.reps || (timed || cardio ? parseInt(it.dose.reps, 10) || 1 : 0));
    const kg = cardio || !r.kg.trim() ? 0 : Number(r.kg.replace(",", "."));
    const msg = validateSet(kg, reps, date, localDate());
    if (msg) return setRows((rs) => rs.map((x, j) => (j === k ? { ...x, state: "failed", error: msg } : x)));
    setRows((rs) => rs.map((x, j) => (j === k ? { ...x, reps: String(reps), state: "saving" } : x)));
    try {
      await saveSet(uid, { id: r.id, exId: it.ex.id, date, kg, reps }, profile);
      setRows((rs) => {
        const next = rs.map((x, j) => (j === k ? { ...x, state: "done" as const } : x));
        if (next.some((x) => x.state !== "done")) onRest(it.dose.rest);
        return next;
      });
    } catch (e) {
      const error = e instanceof OfflineError ? "Chưa có mạng — chưa lưu được" : "Lưu thất bại";
      setRows((rs) => rs.map((x, j) => (j === k ? { ...x, state: "failed", error } : x)));
    }
  }

  const failed = rows.find((r) => r.state === "failed");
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
      {last && last.length > 0 && !cardio && (
        <p className="small muted">Lần trước ({fmtDate(last[0].date).slice(0, 5)}): {last.map((s) => (s.kg ? `${fmtKg(s.kg)}kg×${s.reps}` : `${s.reps}`)).join(" · ")}</p>
      )}
      {loadErr && <p className="small muted">Không tải được lần trước.</p>}
      {hint && online && <p className="hint">↗ {hint}</p>}
      <div className={cardio ? "sets c3" : "sets"}>
        <span className="tiny muted">Set</span>
        {!cardio && <span className="tiny muted">kg</span>}
        <span className="tiny muted">{unit}</span>
        <span className="tiny muted" style={{ textAlign: "center" }}>✓</span>
        {rows.map((r, k) => (
          <SetRow key={r.id} k={k} r={r} cardio={cardio} unit={unit} disabled={!online} onEdit={edit} onTick={tick} />
        ))}
      </div>
      {failed && (
        <div className="banner soft" role="alert">
          <AlertCircle size={16} /> {failed.error}
          {!failed.error?.includes("từ") && !failed.error?.includes("tương lai") && !failed.error?.includes("bước") && (
            <button type="button" className="btn text sm" style={{ marginLeft: "auto", color: "inherit" }} disabled={!online}
              onClick={() => tick(rows.indexOf(failed))}>Thử lại</button>
          )}
        </div>
      )}
      {!cardio && (
        <button type="button" className="btn text sm" style={{ justifySelf: "start" }}
          onClick={() => setRows((rs) => [...rs, { id: newId(), kg: rs.at(-1)?.kg ?? "", reps: "", state: "idle" }])}>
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
  const locked = r.state === "done" || r.state === "saving";
  return (
    <>
      <span className="setn">{k + 1}</span>
      {!cardio && (
        <input className="num-in" inputMode="decimal" aria-label={`Set ${k + 1} kg`} placeholder="—" value={r.kg} disabled={locked}
          aria-invalid={r.state === "failed" || undefined} onChange={(e) => onEdit(k, { kg: e.target.value.replace(/[^\d.,]/g, "").replace(".", ",") })} />
      )}
      <input className="num-in" inputMode="numeric" aria-label={`Set ${k + 1} số ${unit}`} placeholder="0" value={r.reps} disabled={locked}
        aria-invalid={r.state === "failed" || undefined} onChange={(e) => onEdit(k, { reps: e.target.value.replace(/\D/g, "") })} />
      <button type="button" className={`tick${r.state === "done" ? " on" : ""}${r.state === "failed" ? " fail" : ""}`}
        aria-pressed={r.state === "done"} disabled={disabled || r.state === "saving"}
        aria-label={r.state === "done" ? `Bỏ đánh dấu set ${k + 1}` : `Xong set ${k + 1}`} onClick={() => onTick(k)}>
        {r.state === "saving" ? <Loader2 size={20} className="spin" /> : r.state === "failed" ? <AlertCircle size={22} /> : <Check size={22} />}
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
