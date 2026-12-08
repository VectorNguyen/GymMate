import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Copy, Download, Upload } from "lucide-react";
import { exercise } from "../data/exercises";
import { exportCode, fmtKg, merge, parse, today } from "../lib/log";
import { useApp } from "../state";

export default function MeScreen() {
  const { store, setStore, toast, storageOk } = useApp();
  const [code, setCode] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  const byDate = useMemo(() => {
    const m = new Map<string, typeof store.logs>();
    for (const l of store.logs) m.set(l.date, [...(m.get(l.date) ?? []), l]);
    return [...m.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [store]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(exportCode(store));
      toast("Đã chép mã sao lưu — dán vào Ghi chú hoặc Zalo để giữ");
    } catch {
      setCode(exportCode(store));
      toast("Không chép tự động được — mã đã hiện trong ô bên dưới");
    }
  }

  function download() {
    const blob = new Blob([exportCode(store)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `gymmate-${today()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function restore(raw: string) {
    const inc = parse(raw);
    if (!inc) return toast("Mã sao lưu không đúng — kiểm tra lại đã dán đủ chưa");
    setStore((s) => merge(s, inc));
    setCode("");
    toast(`Đã khôi phục ${inc.logs.length} lần ghi`);
  }

  return (
    <main className="page">
      <header className="stack" style={{ gap: 6 }}>
        <h1>Nhật ký của tôi</h1>
        <p className="muted">Không cần đăng nhập. Mọi số liệu chỉ nằm trong trình duyệt trên máy này — người khác không xem được.</p>
      </header>

      {!storageOk && (
        <div className="note warn">
          <b>Trình duyệt đang chặn lưu dữ liệu</b>
          <p className="small">Có thể bạn đang mở ở chế độ ẩn danh. Số liệu sẽ mất khi đóng trang.</p>
        </div>
      )}

      <section className="stack">
        <h2>Lịch sử tập</h2>
        {byDate.length === 0 && (
          <div className="card stack">
            <b>Chưa có buổi tập nào.</b>
            <p className="muted small">Vào Lịch → chọn ngày → “Bắt đầu tập buổi này”, nhập kg × rep và tích từng set.</p>
            <Link to="/" className="btn soft">Mở lịch tập</Link>
          </div>
        )}
        {byDate.slice(0, 30).map(([d, logs]) => (
          <details key={d} className="card">
            <summary style={{ cursor: "pointer", fontWeight: 600, minHeight: 28 }}>
              {d.split("-").reverse().join("/")} · {logs.length} bài · {logs.reduce((n, l) => n + l.sets.length, 0)} set
            </summary>
            <ul style={{ margin: "10px 0 0", paddingLeft: 18, display: "grid", gap: 6 }}>
              {logs.map((l) => (
                <li key={l.exId}>
                  <Link to={`/bai/${l.exId}`}>{exercise(l.exId)?.vi ?? l.exId}</Link>
                  <span className="muted small"> — {l.sets.map((s) => (s.kg ? `${fmtKg(s.kg)}kg×${s.reps}` : s.reps)).join(" · ")}</span>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </section>

      <section className="stack">
        <h2>Sao lưu dữ liệu</h2>
        <div className="note warn">
          <p className="small">
            Dữ liệu sẽ mất nếu xoá dữ liệu trình duyệt, đổi điện thoại hoặc mở bằng trình duyệt khác. Trên iPhone, Safari có thể tự xoá dữ liệu
            của trang không mở trong 7 ngày. Cách giữ: bấm nút <b>Chia sẻ</b> của Safari → <b>Thêm vào MH chính</b> để dùng như app, và thỉnh thoảng sao lưu.
          </p>
        </div>
        <div className="row wrap">
          <button type="button" className="btn" style={{ flex: "1 1 160px" }} onClick={copy}><Copy size={18} /> Chép mã sao lưu</button>
          <button type="button" className="btn ghost" style={{ flex: "1 1 160px" }} onClick={download}><Download size={18} /> Tải file sao lưu</button>
        </div>
      </section>

      <section className="stack">
        <h2>Khôi phục</h2>
        <p className="muted small">Dán mã sao lưu, hoặc chọn file .json đã tải. Dữ liệu sẽ được gộp với dữ liệu hiện có.</p>
        <textarea value={code} onChange={(e) => setCode(e.target.value)} placeholder='{"v":1,"logs":[…]}' aria-label="Mã sao lưu" />
        <div className="row wrap">
          <button type="button" className="btn" style={{ flex: "1 1 140px" }} disabled={!code.trim()} onClick={() => restore(code)}>Khôi phục từ mã</button>
          <label className="btn ghost" style={{ flex: "1 1 140px" }}>
            <Upload size={18} /> Chọn file
            <input type="file" accept="application/json,.json" hidden onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) restore(await f.text());
              e.target.value = "";
            }} />
          </label>
        </div>
      </section>

      <section className="stack">
        <h2>Xoá dữ liệu</h2>
        {!confirmClear ? (
          <button type="button" className="btn ghost" onClick={() => setConfirmClear(true)} disabled={!store.logs.length}>Xoá toàn bộ nhật ký trên máy này</button>
        ) : (
          <div className="note warn">
            <b>Xoá {store.logs.length} lần ghi? Không hoàn tác được.</b>
            <div className="row wrap">
              <button type="button" className="btn" onClick={() => { setStore((s) => ({ ...s, logs: [] })); setConfirmClear(false); toast("Đã xoá nhật ký"); }}>Xoá hết</button>
              <button type="button" className="btn soft" onClick={() => setConfirmClear(false)}>Thôi</button>
            </div>
          </div>
        )}
      </section>

      <p className="muted small">
        GymMate · ảnh minh hoạ từ free-exercise-db (Unlicense). Nội dung tham khảo, không thay lời khuyên y tế.
      </p>
    </main>
  );
}
