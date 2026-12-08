import { useEffect, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { NicknameTakenError, OfflineError, saveProfile } from "../data/api";
import { useSession } from "../data/session";
import { cleanNickname, nicknameError } from "../lib/pr";
import { Back, Toggle } from "../ui/bits";

/** Đặt / đổi biệt danh (AC-09, AC-10). */
export default function NicknameScreen() {
  const { user, profile, setProfile, ready } = useSession();
  const [sp] = useSearchParams();
  const next = sp.get("next") || "/nhat-ky";
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [show, setShow] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setName(profile.nickname);
      setShow(profile.showOnBoard);
    } else if (user) setName(cleanNickname(user.displayName ?? "").slice(0, 24));
  }, [profile, user]);

  if (ready && !user) return <Navigate to="/nhat-ky" replace />;
  const local = nicknameError(name);

  async function save() {
    if (!user || local) return;
    setBusy(true);
    setErr(null);
    try {
      await saveProfile(user.uid, name, show);
      setProfile({ ...(profile ?? {}), nickname: cleanNickname(name), showOnBoard: show });
      nav(next, { replace: true });
    } catch (e) {
      setErr(e instanceof NicknameTakenError ? "Biệt danh đã có người dùng" : e instanceof OfflineError ? "Chưa có mạng — chưa lưu được" : "Lưu chưa được, thử lại nhé");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page">
      <Back to={profile ? "/nhat-ky" : "/"}>Quay lại</Back>
      <h1>Bạn muốn hiện tên gì trên bảng xếp hạng?</h1>
      <div className="field">
        <label htmlFor="nick">Biệt danh</label>
        <input id="nick" className="input" value={name} maxLength={30} aria-invalid={!!(err || (name && local))} aria-describedby="nick-help"
          onChange={(e) => { setName(e.target.value); setErr(null); }} />
        <span id="nick-help" className="muted small">2–24 ký tự, không trùng người khác</span>
        {(err || (name && local)) && <span className="err" role="alert"><AlertCircle size={16} /> {err ?? local}</span>}
      </div>
      <div className="card row spread">
        <span style={{ fontWeight: 600 }}>Hiện tôi trên bảng xếp hạng</span>
        <Toggle on={show} onChange={setShow} label="Hiện tôi trên bảng xếp hạng" />
      </div>
      <button type="button" className="btn block" disabled={!!local || busy || !user} onClick={save}>
        {busy ? "Đang lưu…" : profile ? "Lưu" : "Lưu và bắt đầu tập"}
      </button>
    </main>
  );
}
