import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronRight, Share2, Play } from "lucide-react";
import { group } from "../data/muscles";
import { decode } from "../lib/plan";
import type { Choices } from "../data/types";
import { useApp } from "../state";
import { Plate, Seg } from "../ui/bits";
import "./plan.css";

/** 0 = Thứ 2 … 6 = Chủ nhật */
export const todayIndex = () => (new Date().getDay() + 6) % 7;

export default function PlanScreen() {
  const { plan, choices, setPlan, shareUrl, toast } = useApp();
  const loc = useLocation();
  const nav = useNavigate();

  // Mở từ link chia sẻ: #/?d=4&f=lower…
  useEffect(() => {
    const q = loc.search.slice(1);
    if (!q) return;
    const got = decode(q);
    if (got) {
      setPlan(got.choices, got.swaps);
      toast("Đã mở lịch được chia sẻ");
    }
    nav("/", { replace: true });
  }, [loc.search, nav, setPlan, toast]);

  const set = <K extends keyof Choices>(k: K, v: Choices[K]) => setPlan({ ...choices, [k]: v }, {});
  const tIdx = todayIndex();

  async function share() {
    const text = `Lịch tập của mình trên GymMate: ${plan.template.name}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Lịch tập GymMate", text, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      toast("Đã chép link lịch — dán gửi bạn bè nhé");
    } catch {
      /* người dùng huỷ chia sẻ */
    }
  }

  return (
    <main className="page">
      <header className="stack" style={{ gap: 6 }}>
        <p className="muted small">GymMate · lịch tập cho người mới</p>
        <h1>Tuần này tập gì?</h1>
      </header>

      <section className="card stack" aria-label="Chọn lịch">
        <Q label="Một tuần đi tập được mấy buổi?">
          <Seg label="Số buổi" value={choices.days} onChange={(v) => set("days", v)}
            options={[2, 3, 4, 5, 6].map((n) => ({ v: n as Choices["days"], l: `${n}` }))} />
        </Q>
        <Q label="Muốn ưu tiên phần nào?">
          <Seg label="Ưu tiên" value={choices.focus} onChange={(v) => set("focus", v)}
            options={[{ v: "balanced", l: "Cân đối" }, { v: "upper", l: "Thân trên" }, { v: "lower", l: "Mông · đùi" }]} />
        </Q>
        <Q label="Mục tiêu?">
          <Seg label="Mục tiêu" value={choices.goal} onChange={(v) => set("goal", v)}
            options={[{ v: "muscle", l: "Tăng cơ" }, { v: "tone", l: "Săn chắc · giảm mỡ" }]} />
        </Q>
        <Q label="Tập ở đâu?">
          <Seg label="Dụng cụ" value={choices.equip} onChange={(v) => set("equip", v)}
            options={[{ v: "gym", l: "Phòng gym" }, { v: "dumbbell", l: "Tạ đơn" }, { v: "body", l: "Ở nhà" }]} />
        </Q>
      </section>

      <section className="stack" aria-label="Lịch tuần">
        <div className="stack" style={{ gap: 4 }}>
          <h2>{plan.template.name}</h2>
          <p className="muted">{plan.template.why}</p>
        </div>

        <ol className="week">
          {plan.days.map((d) => (
            <li key={d.index}>
              {d.name ? (
                <Link to={`/ngay/${d.index}`} className={`day${d.index === tIdx ? " today" : ""}`}>
                  <span className="dname">{d.label}</span>
                  <span className="dbody">
                    <b>{d.name}</b>
                    <span className="row wrap" style={{ gap: 6 }}>
                      {d.groups.map((g) => (
                        <span key={g} className="tag small"><Plate g={g} />{group(g).name}</span>
                      ))}
                    </span>
                  </span>
                  <span className="dcount">{d.items.length}<small>bài</small></span>
                  <ChevronRight size={20} className="muted" />
                </Link>
              ) : (
                <div className={`day rest${d.index === tIdx ? " today" : ""}`}>
                  <span className="dname">{d.label}</span>
                  <span className="dbody"><b>Nghỉ</b><span className="muted small">Đi bộ, giãn cơ, ngủ đủ — cơ lớn lên lúc nghỉ.</span></span>
                </div>
              )}
            </li>
          ))}
        </ol>

        <div className="row wrap">
          {plan.days[tIdx].name && (
            <Link to={`/tap/${tIdx}`} className="btn" style={{ flex: "1 1 200px" }}>
              <Play size={18} /> Tập hôm nay ({plan.days[tIdx].label})
            </Link>
          )}
          <button type="button" className="btn ghost" style={{ flex: "1 1 160px" }} onClick={share}>
            <Share2 size={18} /> Gửi lịch này
          </button>
        </div>
        <p className="muted small">
          Lịch tự lưu trên máy này. Bấm vào một ngày để xem nhóm cơ và từng bài; không hợp bài nào thì đổi bài khác.
        </p>
      </section>
    </main>
  );
}

function Q({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="stack" style={{ gap: 8 }}>
      <span style={{ fontWeight: 600 }}>{label}</span>
      {children}
    </div>
  );
}
