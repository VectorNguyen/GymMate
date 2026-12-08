import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ChevronRight, Play, Repeat } from "lucide-react";
import { group, region, regionGroup } from "../data/muscles";
import { alternatives, type PlanItem } from "../lib/plan";
import { useApp } from "../state";
import { Back, EQUIP_LABEL, ExName, ExRow, LEVEL_LABEL, Plate, Sheet, imgUrl } from "../ui/bits";
import { useUiState } from "../preview/fixtures";

export default function DayScreen() {
  const { i } = useParams();
  const { plan, choices, swaps, setPlan, custom, setCustom, toast } = useApp();
  const ui = useUiState(["swap"] as const);
  const day = plan.days[Number(i)];
  const [swapFor, setSwapFor] = useState<PlanItem | null>(() => (ui === "swap" ? day?.items[0] ?? null : null));
  if (!day || !day.name) return <Navigate to="/" replace />;

  const ids = day.items.map((it) => it.ex.id);
  const doSwap = (key: string, exId: string | null) => {
    if (custom && exId) {
      const week = [...custom];
      const d = week[day.index]!;
      const from = swapFor!.ex.id;
      week[day.index] = { ...d, ex: d.ex.map((x) => (x === from ? exId : x)) };
      setCustom(week);
      setSwapFor(null);
      toast("Đã đổi bài");
      return;
    }
    const next = { ...swaps };
    if (exId) next[key] = exId; else delete next[key];
    setPlan(choices, next);
    setSwapFor(null);
    toast(exId ? "Đã đổi bài" : "Đã trả về bài gợi ý");
  };

  return (
    <main className="page">
      <Back to="/">Lịch tuần</Back>
      <header className="stack" style={{ gap: 6 }}>
        <p className="muted">{day.label}</p>
        <h1>{day.name}</h1>
        <p className="muted small">{day.items.length} bài · {choices.goal === "muscle" ? "tăng cơ" : "săn chắc, giảm mỡ"} · {EQUIP_LABEL[choices.equip].toLowerCase()}</p>
      </header>

      <Link to={`/tap/${day.index}`} className="btn block"><Play size={18} /> Bắt đầu tập buổi này</Link>

      {day.groups.map((g) => {
        const items = day.items.filter((it) => regionGroup(it.ex.region) === g);
        const regions = [...new Set(items.map((it) => it.ex.region))];
        return (
          <section key={g} className="stack" aria-label={group(g).name}>
            <div className="row">
              <Plate g={g} lg />
              <div>
                <h2>{group(g).name}</h2>
                <p className="muted small">{regions.map((r) => region(r).name).join(" · ")}</p>
              </div>
            </div>
            {items.map((it) => (
              <div key={it.key} className="stack" style={{ gap: 4 }}>
                <ExRow ex={it.ex} to={`/bai/${it.ex.id}`}
                  meta={`${region(it.ex.region).name}${it.dose.rest ? ` · nghỉ ${it.dose.rest}s` : ""}`}
                  right={<span className="dose">{it.dose.sets === "1" ? it.dose.reps : `${it.dose.sets}×${it.dose.reps}`}</span>} />
                {alternatives(it.ex.id, choices.equip, ids).length > 0 && (
                  <button type="button" className="btn text sm" style={{ justifySelf: "start" }} onClick={() => setSwapFor(it)}>
                    <Repeat size={16} /> Đổi bài
                  </button>
                )}
              </div>
            ))}
          </section>
        );
      })}

      <p className="muted small">Set × rep là gợi ý cho người mới. Rep cuối mỗi set nên thấy nặng nhưng vẫn giữ đúng tư thế.</p>

      {swapFor && (
        <Sheet title={`Đổi ${swapFor.ex.en}`} onClose={() => setSwapFor(null)}>
          <p className="muted small">Bài cùng tập {region(swapFor.ex.region).name.toLowerCase()}, hợp dụng cụ bạn có:</p>
          {alternatives(swapFor.ex.id, choices.equip, ids).map((a) => (
            <button key={a.id} type="button" className="ex" onClick={() => doSwap(swapFor.key, a.id)}>
              <img src={imgUrl(a.img, 1)} alt="" width={72} height={72} />
              <ExName ex={a} extra={`${EQUIP_LABEL[a.equip]} · ${LEVEL_LABEL[a.level].toLowerCase()}`} />
              <ChevronRight size={18} className="muted" />
            </button>
          ))}
          {!custom && swaps[swapFor.key] && (
            <button type="button" className="btn ghost" onClick={() => doSwap(swapFor.key, null)}>Trả về bài gợi ý ban đầu</button>
          )}
          <button type="button" className="btn" onClick={() => setSwapFor(null)}>Đóng</button>
        </Sheet>
      )}
    </main>
  );
}
