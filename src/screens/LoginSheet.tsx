import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { useSession } from "../data/session";
import { Sheet } from "../ui/bits";

/**
 * Sheet đăng nhập Google (AC-09). Đăng nhập xong: chưa có biệt danh → màn đặt biệt danh,
 * có rồi → ở lại màn hiện tại.
 */
export default function LoginSheet({ onClose, next }: { onClose: () => void; next: string }) {
  const { signIn, configured } = useSession();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function go() {
    setBusy(true);
    setErr(null);
    try {
      const { profile } = await signIn();
      if (!profile) nav(`/biet-danh?next=${encodeURIComponent(next)}`);
      else onClose();
    } catch (e) {
      const code = (e as { code?: string }).code ?? "";
      if (code.includes("popup-closed") || code.includes("cancelled")) onClose();
      else setErr("Đăng nhập chưa được. Thử lại, hoặc mở web bằng Safari/Chrome thay vì trình duyệt trong Zalo/Messenger.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet title="Đăng nhập để ghi tạ" onClose={onClose}>
      <p className="muted">Nhật ký lưu trên tài khoản, đổi máy vẫn còn. Xem lịch và bảng xếp hạng không cần đăng nhập.</p>
      {!configured ? (
        <p className="banner soft"><AlertCircle size={16} /> Web chưa nối máy chủ — chưa đăng nhập được.</p>
      ) : (
        <button type="button" className="btn ghost block" onClick={go} disabled={busy}>
          <GoogleG /> {busy ? "Đang mở Google…" : "Tiếp tục với Google"}
        </button>
      )}
      {err && <p className="err" role="alert"><AlertCircle size={16} /> {err}</p>}
      <button type="button" className="btn text block" onClick={onClose}>Để sau</button>
    </Sheet>
  );
}

function GoogleG() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.8 6C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
      <path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.8-6z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.8 6C6.6 42.6 14.6 48 24 48z" />
    </svg>
  );
}
