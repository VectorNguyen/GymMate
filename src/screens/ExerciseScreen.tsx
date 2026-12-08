import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertTriangle, ExternalLink, Lightbulb } from "lucide-react";
import { exercise } from "../data/exercises";
import { region } from "../data/muscles";
import { candidates } from "../lib/plan";
import { Back, EQUIP_LABEL, ExRow, LEVEL_LABEL, RegionTag, imgUrl } from "../ui/bits";
import "./exercise.css";

export default function ExerciseScreen() {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const ex = exercise(id);
  if (!ex) return <main className="page"><Back to="/bai-tap" /><h1>Không tìm thấy bài này</h1></main>;

  const alts = candidates(ex.region, "gym").filter((e) => e.id !== ex.id).slice(0, 4);
  const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

  return (
    <main className="page">
      <button type="button" className="back" onClick={() => (window.history.length > 1 ? nav(-1) : nav("/bai-tap"))}>‹ Quay lại</button>

      <figure className="flip" aria-label={`Minh hoạ ${ex.en}`}>
        <img src={imgUrl(ex.img, 0)} alt={`${ex.vi} — tư thế bắt đầu`} width={480} height={320} />
        <img src={imgUrl(ex.img, 1)} alt={`${ex.vi} — tư thế kết thúc`} width={480} height={320} />
        <figcaption>Ảnh: free-exercise-db</figcaption>
      </figure>

      <header className="stack" style={{ gap: 8 }}>
        <div>
          <h1>{ex.en}</h1>
          <p className="muted" style={{ marginTop: 4 }}>{ex.vi}{ex.aka?.length ? ` · còn gọi: ${ex.aka.join(", ")}` : ""}</p>
        </div>
        <div className="row wrap" style={{ gap: 8 }}>
          <span className="chip" style={{ minHeight: 34 }}><RegionTag r={ex.region} /></span>
          <span className="chip" style={{ minHeight: 34 }}>{EQUIP_LABEL[ex.equip]}</span>
          <span className="chip" style={{ minHeight: 34 }}>Độ khó: {LEVEL_LABEL[ex.level]}</span>
        </div>
        {ex.secondary?.length ? <p className="small muted">Cơ phụ: {ex.secondary.map((r) => region(r).name).join(", ")}</p> : null}
      </header>

      <section className="stack">
        <h2>Cách làm</h2>
        <ol className="steps">{ex.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
      </section>

      <section className="note good">
        <h3><Lightbulb size={20} /> Lưu ý để tập đúng</h3>
        <ul>{ex.tips.map((s, i) => <li key={i}>{s}</li>)}</ul>
      </section>

      {ex.mistakes.length > 0 && (
        <section className="note warn">
          <h3><AlertTriangle size={20} /> Lỗi hay gặp</h3>
          <ul>{ex.mistakes.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </section>
      )}

      <section className="stack">
        <h2>Xem video</h2>
        <a className="btn ghost" href={yt(`${ex.vi} hướng dẫn tập gym`)} target="_blank" rel="noreferrer">Xem video hướng dẫn tiếng Việt <ExternalLink size={16} /></a>
        <a className="btn ghost" href={yt(`${ex.en} proper form`)} target="_blank" rel="noreferrer">Xem video tiếng Anh <ExternalLink size={16} /></a>
      </section>

      {alts.length > 0 && (
        <section className="stack">
          <h2>Bài khác cùng tập {region(ex.region).name.toLowerCase()}</h2>
          {alts.map((a) => <ExRow key={a.id} ex={a} to={`/bai/${a.id}`} meta={EQUIP_LABEL[a.equip]} />)}
          <Link to={`/bai-tap?r=${ex.region}`} className="btn soft">Xem tất cả trong thư viện</Link>
        </section>
      )}

      <p className="muted small">Đau nhói ở khớp (khác với mỏi cơ) thì dừng bài ngay. Có chấn thương cũ, hỏi huấn luyện viên hoặc bác sĩ trước khi tập.</p>
    </main>
  );
}
