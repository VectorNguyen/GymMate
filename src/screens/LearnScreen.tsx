import { ARTICLES, GLOSSARY } from "../data/learn";

export default function LearnScreen() {
  return (
    <main className="page">
      <header className="stack" style={{ gap: 6 }}>
        <h1>Kiến thức cho người mới</h1>
        <p className="muted">Đọc một lần trước buổi đầu tiên — mỗi phần chưa tới một phút.</p>
      </header>

      <nav className="chips" aria-label="Mục lục">
        {ARTICLES.map((a) => <a key={a.id} href={`#${a.id}`} className="chip" onClick={(e) => { e.preventDefault(); document.getElementById(a.id)?.scrollIntoView({ behavior: "smooth" }); }}>{a.title}</a>)}
        <a href="#thuat-ngu" className="chip" onClick={(e) => { e.preventDefault(); document.getElementById("thuat-ngu")?.scrollIntoView({ behavior: "smooth" }); }}>Thuật ngữ</a>
      </nav>

      {ARTICLES.map((a) => (
        <section key={a.id} id={a.id} className="stack" style={{ scrollMarginTop: 16 }}>
          <h2>{a.title}</h2>
          <p style={{ fontWeight: 500 }}>{a.lead}</p>
          <ul style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 8 }}>
            {a.points.map((p, i) => <li key={i}>{p}</li>)}
          </ul>
        </section>
      ))}

      <section id="thuat-ngu" className="stack" style={{ scrollMarginTop: 16 }}>
        <h2>Từ điển phòng gym</h2>
        <dl style={{ margin: 0, display: "grid", gap: 10 }}>
          {GLOSSARY.map(([t, d]) => (
            <div key={t} className="card" style={{ padding: "12px 14px" }}>
              <dt style={{ fontWeight: 700 }}>{t}</dt>
              <dd style={{ margin: 0 }} className="muted">{d}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="muted small">
        Nội dung mang tính tham khảo cho người khoẻ mạnh mới tập, không thay cho lời khuyên của bác sĩ hay huấn luyện viên.
      </p>
    </main>
  );
}
