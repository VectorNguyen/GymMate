import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronRight, Share2, Play, SlidersHorizontal, RotateCcw } from "lucide-react";
import { group } from "../data/muscles";
import { decode } from "../lib/plan";
import { decodeWeek, fromPlan } from "../lib/custom";
import type { Choices } from "../data/types";
import { useApp } from "../state";
import { Dialog, Plate, Seg } from "../ui/bits";
import { useUiState } from "../preview/fixtures";
import "./plan.css";

/** 0 = Thứ 2 … 6 = Chủ nhật */
export const todayIndex = () => (new Date().getDay() + 6) % 7;

export default function PlanScreen() {
  const { plan, choices, setPlan, custom, setCustom, setChoices, shareUrl, toast } = useApp();
  const ui = useUiState(["shared", "link-error", "confirm"] as const);
  const loc = useLocation();
  const nav = useNavigate();
  const [confirm, setConfirm] = useState(ui === "confirm");

  // Xem trước trạng thái (Phase 2)
  useEffect(() => {
    if (ui === "shared") toast("Đã mở lịch được chia sẻ");
    if (ui === "link-error") toast("Link không đúng, đang hiện lịch mặc định", "warn");
  }, [ui, toast]);

  // Mở link chia sẻ: #/?d=4&f=lower…
  useEffect(() => {
    const q = new URLSearchParams(loc.search);
    if (!q.has("d")) return;
    const w = q.get("w");
    q.delete("w");
    const got = decode(q.toString());
    const week = w ? decodeWeek(w) : null;
    if (got && (!w || week)) {
      setPlan(got.choices, got.swaps);
      setCustom(week);
      toast("Đã mở lịch được chia sẻ");
    } else toast("Link không đúng, đang hiện lịch mặc định", "warn");
    nav("/", { replace: true });
  }, [loc.search, nav, setPlan, setCustom, toast]);

  function startCustom() {
    setCustom(fromPlan(plan));
    nav("/chinh-lich");
  }

  const set = <K extends keyof Choices>(k: K, v: Choices[K]) => setPlan({ ...choices, [k]: v }, {});
  const tIdx = todayIndex();
  const today = plan.days[tIdx];
  const next = [1, 2, 3, 4, 5, 6].map((k) => plan.days[(tIdx + k) % 7]).find((d) => d.name);

  async function share() {
    try {
      if (navigator.share) return void (await navigator.share({ title: "Lịch tập GymMate", text: plan.template.name, url: shareUrl }));
      await navigator.clipboard.writeText(shareUrl);
      toast("Đã chép link lịch — dán gửi bạn bè nhé");
    } catch { /* người dùng huỷ */ }
  }

  return (
    <main className="page">
      <header className="stack" style={{ gap: 6 }}>
        <p className="muted small">GymMate · lịch tập cho người mới</p>
        <h1>Tuần này tập gì?</h1>
      </header>

      {custom ? (
      <section className="card stack" aria-label="Lịch tự chỉnh">
        <p style={{ fontWeight: 600 }}>Bạn đang dùng lịch tự chỉnh.</p>
        <Q label="Mục tiêu? (đổi số set × rep)">
          <Seg label="Mục tiêu" value={choices.goal} onChange={(v) => setChoices({ ...choices, goal: v })}
            options={[{ v: "muscle", l: "Tăng cơ" }, { v: "tone", l: "Săn chắc · giảm mỡ" }]} />
        </Q>
        <Link to="/chinh-lich" className="btn block"><SlidersHorizontal size={18} /> Chỉnh lịch</Link>
        <button type="button" className="btn ghost block" onClick={() => { setCustom(null); toast("Đã dùng lại lịch gợi ý"); }}>
          <RotateCcw size={18} /> Dùng lại lịch gợi ý
        </button>
      </section>
      ) : (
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
        <button type="button" className="btn ghost block" onClick={startCustom}>
          <SlidersHorizontal size={18} /> Tự chỉnh lịch này
        </button>
        <p className="muted tiny" style={{ textAlign: "center", marginTop: -4 }}>Tự chọn ngày tập, nhóm cơ và bài — vẫn có gợi ý sẵn.</p>
      </section>
      )}

      <section className="stack" aria-label="Lịch tuần">
        <div className="stack" style={{ gap: 4 }}>
          <h2>{plan.template.name}</h2>
          <p className="muted small">{plan.template.why}</p>
        </div>

        <ol className="week">
          {plan.days.map((d) => (
            <li key={d.index}>
              {d.name ? (
                <Link to={`/ngay/${d.index}`} className={`day${d.index === tIdx ? " today" : ""}`}>
                  <span className="dname">{d.label}</span>
                  <span className="dbody">
                    <b>{d.name}{d.index === tIdx && <span className="badge">Hôm nay</span>}</b>
                    <span className="row wrap" style={{ gap: "4px 10px" }}>
                      {d.groups.map((g) => <span key={g} className="tag small"><Plate g={g} />{group(g).name}</span>)}
                    </span>
                  </span>
                  <span className="dcount">{d.items.length}<small>bài</small></span>
                  <ChevronRight size={20} className="muted chev" />
                </Link>
              ) : (
                <div className={`day rest${d.index === tIdx ? " today" : ""}`}>
                  <span className="dname">{d.label}</span>
                  <span className="dbody">
                    <b>Nghỉ{d.index === tIdx && <span className="badge">Hôm nay</span>}</b>
                    <span className="muted small">Đi bộ, giãn cơ, ngủ đủ</span>
                  </span>
                </div>
              )}
            </li>
          ))}
        </ol>

        {today.name ? (
          <Link to={`/tap/${tIdx}`} className="btn block"><Play size={18} /> Tập hôm nay ({today.label})</Link>
        ) : next ? (
          <div className="stack" style={{ gap: 8 }}>
            <p className="muted small" style={{ textAlign: "center" }}>Hôm nay nghỉ · buổi tới: {next.label} – {next.name}</p>
            <Link to={`/ngay/${next.index}`} className="btn block">Xem buổi {next.label}</Link>
          </div>
        ) : null}
        <button type="button" className="btn ghost block" onClick={share}><Share2 size={18} /> Gửi lịch này</button>
      </section>

      {confirm && (
        <Dialog title="Dùng lịch này thay lịch của bạn?">
          <p className="muted small">Lịch tập hiện tại của bạn sẽ được thay bằng lịch được chia sẻ ({plan.template.name}).</p>
          <button type="button" className="btn block" onClick={() => setConfirm(false)}>Dùng lịch này</button>
          <button type="button" className="btn ghost block" onClick={() => setConfirm(false)}>Giữ lịch của tôi</button>
        </Dialog>
      )}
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
