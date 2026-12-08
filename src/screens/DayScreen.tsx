import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Play, Repeat } from "lucide-react";
import { group, region, regionGroup } from "../data/muscles";
import { alternatives, type PlanItem } from "../lib/plan";
import { useApp } from "../state";
import { Back, ExRow, Plate, Sheet, EQUIP_LABEL } from "../ui/bits";

export default function DayScreen() {
  const { i } = useParams();
  const { plan, choices, swaps, setPlan, toast } = useApp();
  const [swapFor, setSwapFor] = useState<PlanItem | null>(null);
  const day = plan.days[Number(i)];
  if (!day || !day.name) return <Navigate to="/" replace />;

  const ids = day.items.map((it) => it.ex.id);
  const doSwap = (key: string, exId: string) => {
    setPlan(choices, { ...swaps, [key]: exId });
    setSwapFor(null);
    toast("Đã đổi bài");
  };

  return (
    <main className="page">
      <Back to="/">Lịch tuần</Back>
      <header className="stack" style={{ gap: 6 }}>
        <p className="muted">{day.label}</p>
        <h1>{day.name}</h1>
        <p className="muted small">
          {day.items.length} bài · {choices.goal === "muscle" ? "tăng cơ" : "săn chắc, giảm mỡ"} · {EQUIP_LABEL[choices.equip].toLowerCase()}
        </p>
      </header>

      <Link to={`/tap/${day.index}`} className="btn block"><Play size={18} /> Bắt đầu tập buổi này</Link>

      {day.groups.map((g) => {
        const items = day.items.filter((it) => regionGroup(it.ex.region) === g);
        const regions = [...new Set(items.map((it) => it.ex.region))];
        return (
          <section key={g} className="stack" aria-label={group(g).name}>
            <div className="row" style={{ gap: 10 }}>
              <Plate g={g} lg />
              <div>
                <h2>{group(g).name}</h2>
                <p className="muted small">{regions.map((r) => region(r).name).join(" · ")}</p>
              </div>
            </div>
            {items.map((it) => (
              <div key={it.key} className="stack" style={{ gap: 6 }}>
                <ExRow
                  ex={it.ex}
                  to={`/bai/${it.ex.id}`}
                  sub={`${region(it.ex.region).name} · nghỉ ${it.dose.rest ? `${it.dose.rest}s` : "—"}`}
                  right={<span className="dose">{it.dose.sets === "1" ? it.dose.reps : `${it.dose.sets}×${it.dose.reps}`}</span>}
                />
                {alternatives(it.ex.id, choices.equip, ids).length > 0 && (
                  <button type="button" className="btn soft sm" style={{ justifySelf: "end" }} onClick={() => setSwapFor(it)}>
                    <Repeat size={16} /> Máy bận / không có? Đổi bài
                  </button>
                )}
              </div>
            ))}
          </section>
        );
      })}

      <p className="muted small">
        Set × rep là gợi ý cho người mới. Rep cuối mỗi set nên thấy nặng nhưng vẫn giữ đúng tư thế.
      </p>

      {swapFor && (
        <Sheet label="Đổi bài" onClose={() => setSwapFor(null)}>
          <h2>Đổi “{swapFor.ex.vi}”</h2>
          <p className="muted small">Các bài cùng tập {region(swapFor.ex.region).name.toLowerCase()}, hợp dụng cụ bạn có:</p>
          {alternatives(swapFor.ex.id, choices.equip, ids).map((a) => (
            <button key={a.id} type="button" className="ex" style={{ border: 0, textAlign: "left", width: "100%" }} onClick={() => doSwap(swapFor.key, a.id)}>
              <img src={`${import.meta.env.BASE_URL}ex/${a.img}_1.webp`} alt="" width={72} height={72} />
              <span><b>{a.vi}</b><span className="muted small">{EQUIP_LABEL[a.equip]} · {["", "dễ", "vừa", "khó"][a.level]}</span></span>
              <Repeat size={18} className="muted" />
            </button>
          ))}
          {swaps[swapFor.key] && (
            <button type="button" className="btn ghost" onClick={() => {
              const rest = { ...swaps };
              delete rest[swapFor.key];
              setPlan(choices, rest);
              setSwapFor(null);
            }}>Trả về bài gợi ý ban đầu</button>
          )}
          <button type="button" className="btn soft" onClick={() => setSwapFor(null)}>Đóng</button>
        </Sheet>
      )}
    </main>
  );
}
