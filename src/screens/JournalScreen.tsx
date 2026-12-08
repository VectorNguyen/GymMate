import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AlertCircle, ChevronDown, NotebookPen, Pencil, Trash2, WifiOff } from "lucide-react";
import { exercise } from "../data/exercises";
import { fmtDate, fmtKg } from "../lib/format";
import { localDate, validateSet, type SetRec } from "../lib/pr";
import { OfflineError, deleteAccount, deleteSet, logOut, mySets, saveProfile, saveSet } from "../data/api";
import { useSession } from "../data/session";
import { useApp } from "../state";
import { Avatar, Dialog, Empty, ExName, Sheet, SkeletonRows, Toggle } from "../ui/bits";
import LoginSheet from "./LoginSheet";

/** Nhật ký + hồ sơ (spec AC-16, AC-19, AC-23). */
export default function JournalScreen() {
  const { configured, ready, user, profile, setProfile } = useSession();
  const { toast } = useApp();
  const nav = useNavigate();
  const [sets, setSets] = useState<SetRec[] | null>(null);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [editing, setEditing] = useState<SetRec | null>(null);
  const [delStep, setDelStep] = useState<0 | 1 | 2>(0);
  const [confirmText, setConfirmText] = useState("");
  const [busy, setBusy] = useState(false);
  const [login, setLogin] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setError(false);
    try {
      const all = await mySets(user.uid);
      setSets(all);
      setOpen((o) => o ?? all[0]?.date ?? null);
    } catch {
      setError(true);
    }
  }, [user]);
  useEffect(() => { load(); }, [load]);

  const days = useMemo(() => {
    const m = new Map<string, Map<string, SetRec[]>>();
    for (const s of sets ?? []) {
      const d = m.get(s.date) ?? new Map<string, SetRec[]>();
      d.set(s.exId, [...(d.get(s.exId) ?? []), s]);
      m.set(s.date, d);
    }
    return [...m.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [sets]);

  if (ready && user && !profile) return <Navigate to="/biet-danh?next=/nhat-ky" replace />;

  if (!user) {
    return (
      <main className="page">
        <h1>Nhật ký</h1>
        <Empty icon={<NotebookPen size={28} />} title="Đăng nhập để lưu nhật ký tập">
          <p className="muted small">Ghi kg × rep từng set, xem lại lịch sử và lên bảng xếp hạng.</p>
          <button type="button" className="btn sm" onClick={() => setLogin(true)} disabled={!ready && configured}>Đăng nhập với Google</button>
        </Empty>
        {login && <LoginSheet next="/nhat-ky" onClose={() => setLogin(false)} />}
      </main>
    );
  }

  async function toggleShow(v: boolean) {
    if (!user || !profile) return;
    const prev = profile;
    setProfile({ ...profile, showOnBoard: v });
    try {
      await saveProfile(user.uid, profile.nickname, v);
      toast(v ? "Đã hiện bạn trên bảng xếp hạng" : "Đã ẩn bạn khỏi bảng xếp hạng");
    } catch {
      setProfile(prev);
      toast("Chưa lưu được — kiểm tra mạng", "warn");
    }
  }

  async function remove(s: SetRec) {
    if (!user || !profile) return;
    try {
      await deleteSet(user.uid, s, profile);
      setSets((xs) => xs?.filter((x) => x.id !== s.id) ?? null);
      toast("Đã xoá set");
    } catch (e) {
      toast(e instanceof OfflineError ? "Chưa có mạng — chưa xoá được" : "Xoá chưa được", "warn");
    }
  }

  async function removeAccount() {
    if (!user) return;
    setBusy(true);
    try {
      await deleteAccount(user);
      setProfile(null);
      toast("Đã xoá tài khoản và toàn bộ dữ liệu");
      nav("/", { replace: true });
    } catch {
      toast("Chưa xoá được — thử lại nhé", "warn");
    } finally {
      setBusy(false);
      setDelStep(0);
    }
  }

  return (
    <main className="page">
      <header className="row">
        <Avatar name={profile?.nickname ?? "?"} size={48} />
        <div>
          <h1 style={{ fontSize: 30 }}>{profile?.nickname}</h1>
          <p className="muted small">Đăng nhập bằng Google</p>
        </div>
      </header>

      {profile && (
        <section className="card stack" aria-label="Hồ sơ">
          <h2>Hồ sơ</h2>
          <div className="row spread">
            <div><span className="muted tiny">Biệt danh</span><br /><b>{profile.nickname}</b></div>
            <Link to="/biet-danh?next=/nhat-ky" className="btn ghost sm">Sửa</Link>
          </div>
          <div className="row spread">
            <span style={{ fontWeight: 600 }}>Hiện tôi trên bảng xếp hạng</span>
            <Toggle on={profile.showOnBoard} onChange={toggleShow} label="Hiện tôi trên bảng xếp hạng" />
          </div>
        </section>
      )}

      <section className="stack" aria-label="Lịch sử tập">
        <h2>Lịch sử tập</h2>
        {error ? (
          <Empty icon={<WifiOff size={28} />} title="Không tải được nhật ký">
            <button type="button" className="btn sm" onClick={load}>Thử lại</button>
          </Empty>
        ) : !sets ? (
          <SkeletonRows n={3} h={56} />
        ) : days.length === 0 ? (
          <Empty icon={<NotebookPen size={28} />} title="Chưa có buổi tập nào">
            <p className="muted small">Chọn một buổi trong lịch tuần và ghi từng set để theo dõi tiến bộ.</p>
            <Link to="/" className="btn sm">Mở lịch tập</Link>
          </Empty>
        ) : days.map(([date, byEx]) => {
          const count = [...byEx.values()].reduce((n, l) => n + l.length, 0);
          const isOpen = open === date;
          return (
            <div key={date} className="card" style={{ padding: 0 }}>
              <button type="button" className="row spread" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : date)}
                style={{ width: "100%", border: 0, background: "none", padding: "14px 16px", minHeight: 56, textAlign: "left" }}>
                <b>{fmtDate(date)} · {byEx.size} bài · {count} set</b>
                <ChevronDown size={20} style={{ transform: isOpen ? "rotate(180deg)" : undefined }} />
              </button>
              {isOpen && (
                <div className="stack" style={{ padding: "0 16px 14px" }}>
                  {[...byEx.entries()].map(([exId, list]) => {
                    const ex = exercise(exId);
                    return (
                      <div key={exId} className="stack" style={{ gap: 6 }}>
                        {ex ? <ExName ex={ex} /> : <b>{exId}</b>}
                        {list.map((s) => (
                          <div key={s.id} className="row spread" style={{ background: "var(--bg)", borderRadius: 10, padding: "4px 4px 4px 12px" }}>
                            <span className="num" style={{ fontSize: 18 }}>{s.kg ? `${fmtKg(s.kg)} kg × ${s.reps}` : `${s.reps}`}</span>
                            <span className="row" style={{ gap: 4 }}>
                              <button type="button" className="icon-btn" aria-label="Sửa set" onClick={() => setEditing(s)}><Pencil size={16} /></button>
                              <button type="button" className="icon-btn" aria-label="Xoá set" style={{ color: "var(--danger)" }} onClick={() => remove(s)}><Trash2 size={16} /></button>
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </section>

      <section className="stack" aria-label="Tài khoản">
        <h2>Tài khoản</h2>
        <button type="button" className="btn ghost block" onClick={() => logOut().then(() => { setProfile(null); toast("Đã đăng xuất"); })}>Đăng xuất</button>
        <button type="button" className="btn text danger block" onClick={() => setDelStep(1)}>Xoá tài khoản</button>
      </section>

      {editing && user && profile && (
        <EditSet s={editing} onClose={() => setEditing(null)} onSave={async (next) => {
          await saveSet(user.uid, next, profile);
          setSets((xs) => xs?.map((x) => (x.id === next.id ? next : x)) ?? null);
          setEditing(null);
          toast("Đã lưu set");
        }} onDelete={async () => { await remove(editing); setEditing(null); }} />
      )}

      {delStep === 1 && (
        <Dialog title="Xoá tài khoản?">
          <p className="muted small">Bước 1/2 · Toàn bộ nhật ký, biệt danh và kết quả trên bảng xếp hạng sẽ bị xoá vĩnh viễn.</p>
          <button type="button" className="btn danger block" onClick={() => setDelStep(2)}>Tiếp tục</button>
          <button type="button" className="btn ghost block" onClick={() => setDelStep(0)}>Huỷ, giữ tài khoản</button>
        </Dialog>
      )}
      {delStep === 2 && (
        <Dialog title="Xoá tài khoản và toàn bộ dữ liệu?">
          <p className="muted small">Bước 2/2 · Không hoàn tác được. Nhập <b>XOA</b> để xác nhận.</p>
          <input className="input" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} placeholder="XOA" aria-label="Nhập XOA để xác nhận" />
          <button type="button" className="btn danger block" disabled={busy || confirmText.trim().toUpperCase() !== "XOA"} onClick={removeAccount}>
            {busy ? "Đang xoá…" : "Xoá tài khoản vĩnh viễn"}
          </button>
          <button type="button" className="btn ghost block" onClick={() => { setDelStep(0); setConfirmText(""); }}>Huỷ, giữ tài khoản</button>
        </Dialog>
      )}
    </main>
  );
}

function EditSet({ s, onClose, onSave, onDelete }: {
  s: SetRec; onClose: () => void; onSave: (s: SetRec) => Promise<void>; onDelete: () => Promise<void>;
}) {
  const ex = exercise(s.exId);
  const [kg, setKg] = useState(fmtKg(s.kg));
  const [reps, setReps] = useState(String(s.reps));
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const kgNum = Number(kg.replace(",", ".") || 0);
  const repNum = Number(reps);
  const invalid = validateSet(kgNum, repNum, s.date, localDate());

  async function save() {
    if (invalid) return;
    setBusy(true);
    setErr(null);
    try {
      await onSave({ ...s, kg: kgNum, reps: repNum });
    } catch (e) {
      setErr(e instanceof OfflineError ? "Chưa có mạng — chưa lưu được" : "Lưu thất bại, thử lại nhé");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet title="Sửa set" onClose={onClose}>
      <p className="muted small">{ex?.en} · {ex?.vi} · {fmtDate(s.date)}</p>
      <div className="row" style={{ alignItems: "start" }}>
        <div className="field" style={{ flex: 1 }}>
          <label htmlFor="ek">Mức tạ (kg)</label>
          <input id="ek" className="num-in" inputMode="decimal" value={kg} aria-invalid={!!invalid} onChange={(e) => setKg(e.target.value.replace(/[^\d.,]/g, ""))} />
        </div>
        <div className="field" style={{ flex: 1 }}>
          <label htmlFor="er">Số rep</label>
          <input id="er" className="num-in" inputMode="numeric" value={reps} aria-invalid={!!invalid} onChange={(e) => setReps(e.target.value.replace(/\D/g, ""))} />
        </div>
      </div>
      {(invalid || err) && <p className="err" role="alert"><AlertCircle size={16} /> {err ?? invalid}</p>}
      <button type="button" className="btn block" disabled={!!invalid || busy} onClick={save}>{busy ? "Đang lưu…" : "Lưu"}</button>
      <button type="button" className="btn text danger block" onClick={onDelete}>Xoá set</button>
    </Sheet>
  );
}
