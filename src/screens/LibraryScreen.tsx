import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { SearchX } from "lucide-react";
import { EXERCISES } from "../data/exercises";
import { GROUPS, REGIONS, region } from "../data/muscles";
import type { Equip, GroupId, RegionId } from "../data/types";
import { fitsEquip } from "../lib/plan";
import { fold } from "../lib/format";
import { EQUIP_LABEL, Empty, ExRow, Plate, SkeletonRows } from "../ui/bits";

export default function LibraryScreen() {
  const [sp, setSp] = useSearchParams();
  const ui = sp.get("s");
  const r = sp.get("r") as RegionId | null;
  const g = (sp.get("g") as GroupId | null) ?? (r ? region(r).group : null);
  const e = (sp.get("e") as Equip | null) ?? "gym";
  const q = sp.get("q") ?? "";

  const upd = (patch: Record<string, string | null>) => {
    const n = new URLSearchParams(sp);
    for (const [k, v] of Object.entries(patch)) {
      if (v) n.set(k, v);
      else n.delete(k);
    }
    setSp(n, { replace: true });
  };

  const list = useMemo(() => {
    const fq = fold(q.trim());
    return EXERCISES.filter((x) => {
      if (!fitsEquip(x, e)) return false;
      if (r && x.region !== r) return false;
      if (g && region(x.region).group !== g) return false;
      if (!fq) return true;
      const hay = fold([x.vi, x.en, ...(x.aka ?? []), region(x.region).name].join(" "));
      return fq.split(/\s+/).every((w) => hay.includes(w));
    });
  }, [q, r, g, e]);

  const regions = REGIONS.filter((x) => (!g || x.group === g) && list.some((ex) => ex.region === x.id));

  return (
    <main className="page">
      <header className="stack" style={{ gap: 6 }}>
        <h1>Thư viện bài tập</h1>
        <p className="muted small">{EXERCISES.length} bài, chia theo nhóm cơ và từng vùng nhỏ</p>
      </header>

      <input className="input" type="search" placeholder="Tìm: kéo xô, hip thrust, mông…" value={q}
        onChange={(ev) => upd({ q: ev.target.value || null })} aria-label="Tìm bài tập" />

      <div className="stack" style={{ gap: 10 }}>
        <div className="chips" role="group" aria-label="Nhóm cơ">
          <button type="button" className="chip" aria-pressed={!g} onClick={() => upd({ g: null, r: null })}>Tất cả</button>
          {GROUPS.map((x) => (
            <button key={x.id} type="button" className="chip" aria-pressed={g === x.id} onClick={() => upd({ g: x.id, r: null })}>
              <Plate g={x.id} /> {x.name}
            </button>
          ))}
        </div>
        {g && (
          <div className="chips" role="group" aria-label="Vùng cơ">
            <button type="button" className="chip" aria-pressed={!r} onClick={() => upd({ r: null })}>Cả nhóm</button>
            {REGIONS.filter((x) => x.group === g).map((x) => (
              <button key={x.id} type="button" className="chip" aria-pressed={r === x.id} onClick={() => upd({ r: x.id })}>{x.name}</button>
            ))}
          </div>
        )}
        <div className="chips" role="group" aria-label="Dụng cụ">
          {(["gym", "dumbbell", "body"] as Equip[]).map((x) => (
            <button key={x} type="button" className="chip" aria-pressed={e === x} onClick={() => upd({ e: x === "gym" ? null : x })}>
              {x === "gym" ? "Có máy (tất cả)" : x === "dumbbell" ? "Chỉ tạ đơn" : "Ở nhà"}
            </button>
          ))}
        </div>
      </div>

      {ui === "loading" ? (
        <SkeletonRows n={5} />
      ) : list.length === 0 || ui === "empty" ? (
        <Empty icon={<SearchX size={28} />} title="Không có bài nào khớp">
          <p className="muted small">Thử bỏ bớt bộ lọc hoặc tìm bằng tên khác.</p>
          <button type="button" className="btn ghost sm" onClick={() => setSp(new URLSearchParams(), { replace: true })}>Xoá bộ lọc</button>
        </Empty>
      ) : (
        regions.map((rg) => (
          <section key={rg.id} className="stack" aria-label={rg.name}>
            <div className="stack" style={{ gap: 2 }}>
              <h2 className="row"><Plate g={rg.group} lg /> {rg.name}</h2>
              <p className="muted small">{rg.hint}</p>
            </div>
            {list.filter((x) => x.region === rg.id).map((x) => (
              <ExRow key={x.id} ex={x} to={`/bai/${x.id}`} meta={EQUIP_LABEL[x.equip]} />
            ))}
          </section>
        ))
      )}
    </main>
  );
}
