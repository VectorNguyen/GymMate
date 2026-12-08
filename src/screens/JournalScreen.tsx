import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, NotebookPen, Pencil, Trash2 } from "lucide-react";
import { exercise } from "../data/exercises";
import { fmtDate, fmtKg } from "../lib/format";
import { Avatar, Dialog, Empty, ExName, Sheet, Toggle } from "../ui/bits";
import { SAMPLE_JOURNAL, SAMPLE_USER, useUiState, type SampleSet } from "../preview/fixtures";

/** Nhật ký + hồ sơ (spec AC-16, AC-19, AC-23). Phase 2: dữ liệu mẫu, chưa lưu. */
export default function JournalScreen() {
  const ui = useUiState(["empty", "edit", "delete"] as const);
  const days = ui === "empty" ? [] : SAMPLE_JOURNAL;
  const [open, setOpen] = useState<string | null>(days[0]?.date ?? null);
  const [show, setShow] = useState(SAMPLE_USER.showOnBoard);
  const [editing, setEditing] = useState<{ exId: string; date: string; set: SampleSet } | null>(() =>
    ui === "edit" ? { exId: days[0].logs[0].exId, date: days[0].date, set: days[0].logs[0].sets[0] } : null,
  );
  const [delStep, setDelStep] = useState<0 | 1 | 2>(ui === "delete" ? 1 : 0);
  const [confirmText, setConfirmText] = useState("");

  return (
    <main className="page">
      <header className="row">
        <Avatar name={SAMPLE_USER.nickname} size={48} />
        <div>
          <h1 style={{ fontSize: 30 }}>{SAMPLE_USER.nickname}</h1>
          <p className="muted small">Đăng nhập bằng Google</p>
        </div>
      </header>

      <section className="card stack" aria-label="Hồ sơ">
        <h2>Hồ sơ</h2>
        <div className="row spread">
          <div><span className="muted tiny">Biệt danh</span><br /><b>{SAMPLE_USER.nickname}</b></div>
          <Link to="/biet-danh" className="btn ghost sm">Sửa</Link>
        </div>
        <div className="row spread">
          <span style={{ fontWeight: 600 }}>Hiện tôi trên bảng xếp hạng</span>
          <Toggle on={show} onChange={setShow} label="Hiện tôi trên bảng xếp hạng" />
        </div>
      </section>

      <section className="stack" aria-label="Lịch sử tập">
        <h2>Lịch sử tập</h2>
        {days.length === 0 ? (
          <Empty icon={<NotebookPen size={28} />} title="Chưa có buổi tập nào">
            <p className="muted small">Chọn một buổi trong lịch tuần và ghi từng set để theo dõi tiến bộ.</p>
            <Link to="/" className="btn sm">Mở lịch tập</Link>
          </Empty>
        ) : days.map((d) => {
          const sets = d.logs.reduce((n, l) => n + l.sets.length, 0);
          const isOpen = open === d.date;
          return (
            <div key={d.date} className="card" style={{ padding: 0 }}>
              <button type="button" className="row spread" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : d.date)}
                style={{ width: "100%", border: 0, background: "none", padding: "14px 16px", minHeight: 56, textAlign: "left" }}>
                <b>{fmtDate(d.date)} · {d.logs.length} bài · {sets} set</b>
                <ChevronDown size={20} style={{ transform: isOpen ? "rotate(180deg)" : undefined }} />
              </button>
              {isOpen && (
                <div className="stack" style={{ padding: "0 16px 14px" }}>
                  {d.logs.map((l) => {
                    const ex = exercise(l.exId);
                    return (
                      <div key={l.exId} className="stack" style={{ gap: 6 }}>
                        {ex && <ExName ex={ex} />}
                        {l.sets.map((s) => (
                          <div key={s.id} className="row spread" style={{ background: "var(--bg)", borderRadius: 10, padding: "4px 4px 4px 12px" }}>
                            <span className="num" style={{ fontSize: 18 }}>{fmtKg(s.kg)} kg × {s.reps}</span>
                            <span className="row" style={{ gap: 4 }}>
                              <button type="button" className="icon-btn" aria-label="Sửa set" onClick={() => setEditing({ exId: l.exId, date: d.date, set: s })}><Pencil size={16} /></button>
                              <button type="button" className="icon-btn" aria-label="Xoá set" style={{ color: "var(--danger)" }}><Trash2 size={16} /></button>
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
        <button type="button" className="btn ghost block">Đăng xuất</button>
        <button type="button" className="btn text danger block" onClick={() => setDelStep(1)}>Xoá tài khoản</button>
      </section>

      {editing && <EditSet data={editing} onClose={() => setEditing(null)} />}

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
          <button type="button" className="btn danger block" disabled={confirmText.trim().toUpperCase() !== "XOA"}>Xoá tài khoản vĩnh viễn</button>
          <button type="button" className="btn ghost block" onClick={() => { setDelStep(0); setConfirmText(""); }}>Huỷ, giữ tài khoản</button>
        </Dialog>
      )}
    </main>
  );
}

function EditSet({ data, onClose }: { data: { exId: string; date: string; set: SampleSet }; onClose: () => void }) {
  const ex = exercise(data.exId);
  const [kg, setKg] = useState(fmtKg(data.set.kg));
  const [reps, setReps] = useState(String(data.set.reps));
  const kgNum = Number(kg.replace(",", "."));
  const repNum = Number(reps);
  const kgErr = !(kgNum >= 0 && kgNum <= 500) ? "Số kg từ 0 đến 500" : null;
  const repErr = !(repNum >= 1 && repNum <= 100) ? "Số rep từ 1 đến 100" : null;
  return (
    <Sheet title="Sửa set" onClose={onClose}>
      <p className="muted small">{ex?.en} · {ex?.vi} · {fmtDate(data.date)}</p>
      <div className="row" style={{ alignItems: "start" }}>
        <div className="field" style={{ flex: 1 }}>
          <label htmlFor="ek">Mức tạ (kg)</label>
          <input id="ek" className="num-in" inputMode="decimal" value={kg} aria-invalid={!!kgErr} onChange={(e) => setKg(e.target.value.replace(/[^\d.,]/g, ""))} />
          {kgErr && <span className="err">{kgErr}</span>}
        </div>
        <div className="field" style={{ flex: 1 }}>
          <label htmlFor="er">Số rep</label>
          <input id="er" className="num-in" inputMode="numeric" value={reps} aria-invalid={!!repErr} onChange={(e) => setReps(e.target.value.replace(/\D/g, ""))} />
          {repErr && <span className="err">{repErr}</span>}
        </div>
      </div>
      <button type="button" className="btn block" disabled={!!kgErr || !!repErr} onClick={onClose}>Lưu</button>
      <button type="button" className="btn text danger block" onClick={onClose}>Xoá set</button>
    </Sheet>
  );
}
