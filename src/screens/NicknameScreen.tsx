import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { Back, Toggle } from "../ui/bits";
import { useUiState } from "../preview/fixtures";

/** Biệt danh 2–24 ký tự, không trùng (spec AC-10). Phase 2: kiểm tra trùng là giả lập qua ?s=taken. */
export default function NicknameScreen() {
  const ui = useUiState(["taken"] as const);
  const nav = useNavigate();
  const [name, setName] = useState("Vector");
  const [show, setShow] = useState(true);
  const len = name.trim().length;
  const error = len < 2 || len > 24 ? "Biệt danh cần từ 2 đến 24 ký tự" : ui === "taken" ? "Biệt danh đã có người dùng" : null;

  return (
    <main className="page">
      <Back to="/">Quay lại</Back>
      <h1>Bạn muốn hiện tên gì trên bảng xếp hạng?</h1>
      <div className="field">
        <label htmlFor="nick">Biệt danh</label>
        <input id="nick" className="input" value={name} maxLength={30} aria-invalid={!!error} aria-describedby="nick-help"
          onChange={(e) => setName(e.target.value)} />
        <span id="nick-help" className="muted small">2–24 ký tự, không trùng người khác</span>
        {error && <span className="err" role="alert"><AlertCircle size={16} /> {error}</span>}
      </div>
      <div className="card row spread">
        <span style={{ fontWeight: 600 }}>Hiện tôi trên bảng xếp hạng</span>
        <Toggle on={show} onChange={setShow} label="Hiện tôi trên bảng xếp hạng" />
      </div>
      <button type="button" className="btn block" disabled={!!error} onClick={() => nav("/")}>Lưu và bắt đầu tập</button>
    </main>
  );
}
