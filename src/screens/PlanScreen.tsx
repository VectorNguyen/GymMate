import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronRight, Share2, Play, SlidersHorizontal } from "lucide-react";
import { group } from "../data/muscles";
import { fromPlan } from "../lib/custom";
import { useSession } from "../data/session";
import type { Choices } from "../data/types";
import { useApp } from "../state";
import { Dialog, Plate, Seg, Sheet } from "../ui/bits";
import "./plan.css";

/** 0 = Thứ 2 … 6 = Chủ nhật */
export const todayIndex = () => (new Date().getDay() + 6) % 7;

export default function PlanScreen() {
  const { plan, choices, setPlan, custom, setCustom, setChoices, shareUrl, applyQuery, toast } = useApp();
  const { profile, ready } = useSession();
  const loc = useLocation();
  const nav = useNavigate();
  const [pending, setPending] = useState<string | null>(null);

  // Mở link chia sẻ: #/?d=4&f=lower… (AC-05). Đã có lịch trong tài khoản thì hỏi trước (AC-24).
  useEffect(() => {
    if (!ready) return;
    const raw = loc.search.slice(1);
    if (!new URLSearchParams(raw).has("d")) return;
    nav("/", { replace: true });
    if (profile?.plan && profile.plan !== raw) {
      setPending(raw);
      return;
    }
    if (applyQuery(raw)) toast("Đã mở lịch được chia sẻ");
    else toast("Link không đúng, đang hiện lịch mặc định", "warn");
  }, [ready, loc.search, nav, applyQuery, toast, profile?.plan]);

  const [startSheet, setStartSheet] = useState(false);
  const [leaveCustom, setLeaveCustom] = useState(false);

  function startCustom(blank: boolean) {
    setCustom(blank ? [null, null, null, null, null, null, null] : fromPlan(plan));
    setStartSheet(false);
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

      <Seg label="Cách lập lịch" value={custom ? "custom" : "suggest"}
        onChange={(v) => (v === "custom" ? (custom ? null : setStartSheet(true)) : custom ? setLeaveCustom(true) : null)}
        options={[{ v: "suggest", l: "Lịch gợi ý" }, { v: "custom", l: "Tự tạo lịch" }]} />

      {custom ? (
      <section className="card stack" aria-label="Lịch tự tạo">
        <p style={{ fontWeight: 600 }}>Lịch do bạn tự tạo: chọn ngày tập, rồi bấm vào từng ngày để chọn nhóm cơ và bài.</p>
        <Link to="/chinh-lich" className="btn block"><SlidersHorizontal size={18} /> Chọn ngày và bài tập</Link>
        <Q label="Mục tiêu? (đổi số set × rep)">
          <Seg label="Mục tiêu" value={choices.goal} onChange={(v) => setChoices({ ...choices, goal: v })}
            options={[{ v: "muscle", l: "Tăng cơ" }, { v: "tone", l: "Săn chắc · giảm mỡ" }]} />
        </Q>
        <Q label="Tập ở đâu? (lọc bài gợi ý)">
          <Seg label="Dụng cụ" value={choices.equip} onChange={(v) => setChoices({ ...choices, equip: v })}
            options={[{ v: "gym", l: "Phòng gym" }, { v: "dumbbell", l: "Tạ đơn" }, { v: "body", l: "Ở nhà" }]} />
        </Q>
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
        <button type="button" className="btn ghost block" onClick={() => startCustom(false)}>
          <SlidersHorizontal size={18} /> Sửa lịch này theo ý mình
        </button>
      </section>
      )}

      {startSheet && (
        <Sheet title="Tự tạo lịch" onClose={() => setStartSheet(false)}>
          <p className="muted">Bạn muốn bắt đầu từ đâu?</p>
          <button type="button" className="ex" style={{ gridTemplateColumns: "minmax(0,1fr) auto", padding: 16 }} onClick={() => startCustom(true)}>
            <span className="stack" style={{ gap: 2 }}><b>Từ trang trắng</b><span className="muted small">Tự chọn từng ngày tập, nhóm cơ và bài.</span></span>
            <ChevronRight size={20} className="muted" />
          </button>
          <button type="button" className="ex" style={{ gridTemplateColumns: "minmax(0,1fr) auto", padding: 16 }} onClick={() => startCustom(false)}>
            <span className="stack" style={{ gap: 2 }}><b>Từ lịch gợi ý hiện tại</b><span className="muted small">Chép “{plan.template.name}” rồi sửa theo ý mình.</span></span>
            <ChevronRight size={20} className="muted" />
          </button>
        </Sheet>
      )}

      {leaveCustom && (
        <Dialog title="Quay lại lịch gợi ý?">
          <p className="muted small">Lịch bạn tự tạo sẽ bị thay bằng lịch gợi ý theo 4 câu hỏi.</p>
          <button type="button" className="btn block" onClick={() => { setCustom(null); setLeaveCustom(false); toast("Đã dùng lịch gợi ý"); }}>Dùng lịch gợi ý</button>
          <button type="button" className="btn ghost block" onClick={() => setLeaveCustom(false)}>Giữ lịch của tôi</button>
        </Dialog>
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

      {pending && (
        <Dialog title="Dùng lịch này thay lịch của bạn?">
          <p className="muted small">Lịch tập đang lưu trong tài khoản của bạn sẽ được thay bằng lịch được chia sẻ.</p>
          <button type="button" className="btn block" onClick={() => {
            if (applyQuery(pending)) toast("Đã dùng lịch được chia sẻ");
            else toast("Link không đúng, giữ lịch của bạn", "warn");
            setPending(null);
          }}>Dùng lịch này</button>
          <button type="button" className="btn ghost block" onClick={() => setPending(null)}>Giữ lịch của tôi</button>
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
