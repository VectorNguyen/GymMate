import { Link, Navigate, useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { group } from "../data/muscles";
import { WEEKDAYS } from "../lib/plan";
import { useApp } from "../state";
import { Back, Plate, Toggle } from "../ui/bits";
import "./plan.css";

/** Tự chỉnh lịch: bật/tắt ngày tập, bấm vào ngày để chọn nhóm cơ và bài. */
export default function CustomWeekScreen() {
  const { custom, setCustom, plan, toast } = useApp();
  const nav = useNavigate();
  if (!custom) return <Navigate to="/" replace />;

  const setTraining = (i: number, on: boolean) => {
    const next = [...custom];
    next[i] = on ? { name: "", ex: [] } : null;
    setCustom(next);
    if (on) nav(`/chinh-lich/${i}`);
  };
  const count = custom.filter(Boolean).length;

  return (
    <main className="page">
      <Back to="/">Lịch tuần</Back>
      <header className="stack" style={{ gap: 6 }}>
        <h1>Chỉnh lịch của tôi</h1>
        <p className="muted small">
          {count === 0 ? "Bước 1: bật những ngày bạn đi tập. Bước 2: bấm vào từng ngày để chọn nhóm cơ và bài." : `Đang có ${count} buổi/tuần. Bấm vào ngày để chọn nhóm cơ và bài.`}
        </p>
      </header>

      <ol className="week">
        {WEEKDAYS.map((label, i) => {
          const d = plan.days[i];
          const on = !!custom[i];
          return (
            <li key={label} className={on ? "day" : "day rest"} style={{ gridTemplateColumns: "70px minmax(0,1fr) auto" }}>
              <span className="dname">{label}</span>
              {on ? (
                <Link to={`/chinh-lich/${i}`} className="dbody" style={{ textDecoration: "none" }}>
                  <b>{d.name} <ChevronRight size={16} className="muted" /></b>
                  {d.groups.length ? (
                    <span className="row wrap" style={{ gap: "4px 10px" }}>
                      {d.groups.map((g) => <span key={g} className="tag small"><Plate g={g} />{group(g).name}</span>)}
                    </span>
                  ) : <span className="muted small">Chưa có bài — bấm để chọn</span>}
                  <span className="muted tiny">{d.items.length} bài</span>
                </Link>
              ) : (
                <span className="dbody"><b>Nghỉ</b><span className="muted small">Bật để thêm buổi tập</span></span>
              )}
              <Toggle on={on} onChange={(v) => setTraining(i, v)} label={`${label}: ${on ? "đang tập" : "nghỉ"}`} />
            </li>
          );
        })}
      </ol>

      <button type="button" className="btn block" disabled={count === 0} onClick={() => { toast("Đã lưu lịch của bạn"); nav("/"); }}>
        Xong
      </button>
      {count === 0 && <p className="err" style={{ justifyContent: "center" }}>Bật ít nhất một ngày tập</p>}
    </main>
  );
}
