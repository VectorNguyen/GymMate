import { useState } from "react";
import { Link } from "react-router-dom";
import { Crown, Trophy, WifiOff } from "lucide-react";
import { exercise } from "../data/exercises";
import { fmtKg } from "../lib/format";
import { Avatar, Empty, Seg } from "../ui/bits";
import { BOARD_EXERCISES, SAMPLE_BOARD, SAMPLE_USER, useUiState, type BoardRow } from "../preview/fixtures";
import "./leaderboard.css";

/** Bảng xếp hạng top 5: bục 1–2–3, dòng 4–5, "Hạng của bạn" (spec §6, AC-18, AC-26). */
export default function LeaderboardScreen() {
  const ui = useUiState(["loading", "empty", "error"] as const);
  const [exId, setExId] = useState<string>(BOARD_EXERCISES[0]);
  const [period, setPeriod] = useState<"all" | "month">("all");
  const rows: BoardRow[] = ui === "empty" ? [] : (SAMPLE_BOARD[exId] ?? []).slice(0, 5);
  const [p1, p2, p3] = rows;

  return (
    <main className="page">
      <header className="stack" style={{ gap: 6 }}>
        <h1>Bảng xếp hạng</h1>
        <p className="muted small">Xếp theo số kg cao nhất · số liệu tự ghi, máy mỗi phòng gym khác nhau</p>
      </header>

      <div className="chips" role="group" aria-label="Chọn bài">
        {BOARD_EXERCISES.map((id) => {
          const ex = exercise(id)!;
          return (
            <button key={id} type="button" className="chip two" aria-pressed={exId === id} onClick={() => setExId(id)}>
              <span>{ex.en}</span><small>{ex.vi}</small>
            </button>
          );
        })}
      </div>

      <Seg label="Khoảng thời gian" value={period} onChange={setPeriod}
        options={[{ v: "all", l: "Mọi thời điểm" }, { v: "month", l: "Tháng này" }]} />

      {ui === "loading" ? (
        <div aria-busy="true" aria-label="Đang tải" className="stack">
          <div className="podium">{[0, 1, 2].map((k) => <div key={k} className={`skel spot s${k}`} />)}</div>
          <div className="skel" style={{ height: 56 }} />
          <div className="skel" style={{ height: 56 }} />
        </div>
      ) : ui === "error" ? (
        <Empty icon={<WifiOff size={28} />} title="Không tải được bảng xếp hạng">
          <p className="muted small">Kiểm tra kết nối mạng rồi thử lại.</p>
          <button type="button" className="btn sm">Thử lại</button>
        </Empty>
      ) : rows.length === 0 ? (
        <Empty icon={<Trophy size={28} />} title="Chưa ai ghi bài này — bạn là người đầu tiên?">
          <Link to="/" className="btn sm">Ghi tạ ngay</Link>
        </Empty>
      ) : (
        <>
          <ol className="podium" aria-label="Top 3">
            {p2 && <Spot row={p2} rank={2} />}
            {p1 && <Spot row={p1} rank={1} />}
            {p3 && <Spot row={p3} rank={3} />}
          </ol>
          {rows.length > 3 && (
            <ol className="ranks" start={4}>
              {rows.slice(3).map((r, k) => (
                <li key={r.nickname} className="rankrow">
                  <span className="num rnum">{k + 4}</span>
                  <Avatar name={r.nickname} size={36} />
                  <span className="rname">{r.nickname}</span>
                  <span className="num rkg">{fmtKg(r.kg)} kg</span>
                </li>
              ))}
            </ol>
          )}
          <div className="rankrow me" aria-label="Hạng của bạn">
            <span className="num rnum">#{SAMPLE_USER.rank}</span>
            <span className="rname">Hạng của bạn</span>
            <span className="num rkg">{SAMPLE_USER.best} kg</span>
          </div>
        </>
      )}
    </main>
  );
}

function Spot({ row, rank }: { row: BoardRow; rank: 1 | 2 | 3 }) {
  return (
    <li className={`spot s${rank}`}>
      {rank === 1 && <Crown size={20} className="crown" aria-hidden />}
      <span className="medal num">#{rank}</span>
      <Avatar name={row.nickname} size={rank === 1 ? 52 : 42} />
      <span className="sname">{row.nickname}</span>
      <span className="num skg">{fmtKg(row.kg)}<small> kg</small></span>
    </li>
  );
}
