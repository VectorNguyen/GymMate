import { useMemo, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { ArrowDown, ArrowUp, Plus, Sparkles, Trash2 } from "lucide-react";
import { exercise } from "../data/exercises";
import { GROUPS, region, regionGroup } from "../data/muscles";
import type { GroupId } from "../data/types";
import { WEEKDAYS } from "../lib/plan";
import { MAX_EX_PER_DAY, MAX_NAME, addable, autoName, move, suggestFor } from "../lib/custom";
import { fold } from "../lib/format";
import { useApp } from "../state";
import { Back, EQUIP_LABEL, Empty, ExName, Plate, Sheet, imgUrl } from "../ui/bits";

/** Chỉnh một ngày: chọn nhóm cơ → gợi ý bài, tự thêm/bớt/đổi thứ tự bài. */
export default function CustomDayScreen() {
  const { i = "" } = useParams();
  const idx = Number(i);
  const { custom, setCustom, choices, plan, toast } = useApp();
  const nav = useNavigate();
  const day = custom?.[idx];
  const [groups, setGroups] = useState<GroupId[]>(() =>
    day ? [...new Set(day.ex.map((id) => exercise(id)).filter(Boolean).map((e) => regionGroup(e!.region)))] : [],
  );
  const [adding, setAdding] = useState(false);
  const [q, setQ] = useState("");

  const suggestions = useMemo(
    () => (day ? suggestFor(groups, choices.equip, day.ex).slice(0, 6) : []),
    [groups, choices.equip, day],
  );
  if (!custom || !day || !(idx >= 0 && idx < 7)) return <Navigate to="/chinh-lich" replace />;

  const save = (patch: Partial<typeof day>) => {
    const next = [...custom];
    next[idx] = { ...day, ...patch };
    setCustom(next);
  };
  const full = day.ex.length >= MAX_EX_PER_DAY;
  const add = (id: string) => {
    if (full) return toast(`Tối đa ${MAX_EX_PER_DAY} bài mỗi buổi`, "warn");
    save({ ex: [...day.ex, id] });
    toast("Đã thêm bài");
  };
  const fill = () => {
    const room = MAX_EX_PER_DAY - day.ex.length;
    const ids = suggestFor(groups, choices.equip, day.ex).slice(0, room);
    if (!ids.length) return toast("Không còn bài gợi ý hợp dụng cụ", "warn");
    save({ ex: [...day.ex, ...ids] });
    toast(`Đã thêm ${ids.length} bài gợi ý`);
  };
  const toggleGroup = (g: GroupId) => setGroups((gs) => (gs.includes(g) ? gs.filter((x) => x !== g) : [...gs, g]));
  const items = plan.days[idx].items;
  const fq = fold(q.trim());
  const pool = addable(groups, choices.equip, day.ex).filter((e) => !fq || fold(`${e.en} ${e.vi} ${(e.aka ?? []).join(" ")}`).includes(fq));

  return (
    <main className="page">
      <Back to="/chinh-lich">Chỉnh lịch</Back>
      <header className="stack" style={{ gap: 6 }}>
        <p className="muted">{WEEKDAYS[idx]}</p>
        <h1>{day.name || autoName(groups)}</h1>
      </header>

      <div className="field">
        <label htmlFor="dn">Tên buổi (tuỳ chọn)</label>
        <input id="dn" className="input" value={day.name} maxLength={MAX_NAME} placeholder={autoName(groups)}
          onChange={(e) => save({ name: e.target.value })} />
      </div>

      <section className="stack" aria-label="Nhóm cơ">
        <h2>Nhóm cơ hôm nay</h2>
        <div className="row wrap" style={{ gap: 8 }}>
          {GROUPS.map((g) => (
            <button key={g.id} type="button" className="chip" aria-pressed={groups.includes(g.id)} onClick={() => toggleGroup(g.id)}>
              <Plate g={g.id} /> {g.name}
            </button>
          ))}
        </div>
        {groups.length > 0 && (
          <button type="button" className="btn ghost block" onClick={fill} disabled={full}>
            <Sparkles size={18} /> Thêm bài gợi ý cho {groups.length} nhóm đã chọn
          </button>
        )}
      </section>

      <section className="stack" aria-label="Bài trong buổi">
        <div className="row spread"><h2>Bài trong buổi</h2><span className="muted small">{day.ex.length}/{MAX_EX_PER_DAY}</span></div>
        {items.length === 0 ? (
          <Empty icon={<Sparkles size={26} />} title="Chưa có bài nào">
            <p className="muted small">Chọn nhóm cơ ở trên rồi bấm “Thêm bài gợi ý”, hoặc tự thêm từng bài.</p>
          </Empty>
        ) : items.map((it, k) => (
          <div key={it.ex.id} className="ex" style={{ gridTemplateColumns: "56px minmax(0,1fr) auto" }}>
            <img src={imgUrl(it.ex.img, 1)} alt="" width={56} height={56} style={{ width: 56, height: 56 }} />
            <span className="stack" style={{ gap: 2 }}>
              <ExName ex={it.ex} />
              <span className="meta">{region(it.ex.region).name} · {it.dose.sets === "1" ? it.dose.reps : `${it.dose.sets}×${it.dose.reps}`}</span>
            </span>
            <span className="row" style={{ gap: 2 }}>
              <button type="button" className="icon-btn" aria-label="Lên trên" disabled={k === 0} onClick={() => save({ ex: move(day.ex, k, k - 1) })}><ArrowUp size={16} /></button>
              <button type="button" className="icon-btn" aria-label="Xuống dưới" disabled={k === items.length - 1} onClick={() => save({ ex: move(day.ex, k, k + 1) })}><ArrowDown size={16} /></button>
              <button type="button" className="icon-btn" aria-label={`Bỏ ${it.ex.en}`} style={{ color: "var(--danger)" }} onClick={() => save({ ex: day.ex.filter((x) => x !== it.ex.id) })}><Trash2 size={16} /></button>
            </span>
          </div>
        ))}
        <button type="button" className="btn block" onClick={() => setAdding(true)} disabled={full}><Plus size={18} /> Tự thêm bài</button>
      </section>

      <div className="row wrap">
        <button type="button" className="btn soft" style={{ flex: "1 1 140px" }} onClick={() => nav("/chinh-lich")}>Xong ngày này</button>
        <button type="button" className="btn text danger" style={{ flex: "1 1 140px" }} onClick={() => {
          const next = [...custom]; next[idx] = null; setCustom(next); nav("/chinh-lich");
        }}>Đổi thành ngày nghỉ</button>
      </div>

      {adding && (
        <Sheet title="Thêm bài" onClose={() => { setAdding(false); setQ(""); }}>
          <input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm bài…" aria-label="Tìm bài" />
          <p className="muted small">{groups.length ? `Bài thuộc ${groups.length} nhóm đã chọn` : "Tất cả nhóm cơ"} · {EQUIP_LABEL[choices.equip].toLowerCase()}</p>
          {!fq && suggestions.length > 0 && (
            <>
              <h3><Sparkles size={16} /> Gợi ý</h3>
              {suggestions.map((id) => <AddRow key={id} id={id} onAdd={add} />)}
              <h3>Tất cả</h3>
            </>
          )}
          {pool.length === 0 ? <p className="muted">Không có bài nào khớp.</p> : pool.map((e) => <AddRow key={e.id} id={e.id} onAdd={add} />)}
        </Sheet>
      )}
    </main>
  );
}

function AddRow({ id, onAdd }: { id: string; onAdd: (id: string) => void }) {
  const e = exercise(id)!;
  return (
    <button type="button" className="ex" style={{ gridTemplateColumns: "56px minmax(0,1fr) auto" }} onClick={() => onAdd(id)}>
      <img src={imgUrl(e.img, 1)} alt="" width={56} height={56} style={{ width: 56, height: 56 }} />
      <ExName ex={e} extra={region(e.region).name} />
      <Plus size={20} />
    </button>
  );
}
