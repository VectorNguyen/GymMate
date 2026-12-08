import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Crown, Trophy, WifiOff } from "lucide-react";
import { exercise } from "../data/exercises";
import { fmtKg } from "../lib/format";
import { BOARD_EXERCISES, vnMonth, type BoardEntry } from "../lib/pr";
import { myRank, topBoard } from "../data/api";
import { useSession } from "../data/session";
import { Avatar, Empty, Seg } from "../ui/bits";
import "./leaderboard.css";

/** Bảng xếp hạng top 5: bục 1–2–3, dòng 4–5, "Hạng của bạn" (spec §6, AC-18, AC-20, AC-26). */
export default function LeaderboardScreen() {
  const { configured, user, profile } = useSession();
  const [exId, setExId] = useState<string>(BOARD_EXERCISES[0]);
  const [period, setPeriod] = useState<"all" | "month">("all");
  const [rows, setRows] = useState<BoardEntry[] | null>(null);
  const [me, setMe] = useState<{ rank: number; kg: number } | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    if (!configured) return;
    setRows(null);
    setError(false);
    const p = period === "all" ? "all" : vnMonth();
    try {
      const top = await topBoard(exId, p);
      setRows(top);
      setMe(user && profile?.showOnBoard && !top.some((r) => r.uid === user.uid) ? await myRank(user.uid, exId, p) : null);
    } catch {
      setError(true);
    }
  }, [configured, exId, period, user, profile]);

  useEffect(() => {
    load();
  }, [load]);

  const [p1, p2, p3] = rows ?? [];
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

      {!configured ? (
        <Empty icon={<AlertCircle size={28} />} title="Bảng xếp hạng chưa mở">
          <p className="muted small">Web chưa nối máy chủ.</p>
        </Empty>
      ) : error ? (
        <Empty icon={<WifiOff size={28} />} title="Không tải được bảng xếp hạng">
          <p className="muted small">Kiểm tra kết nối mạng rồi thử lại.</p>
          <button type="button" className="btn sm" onClick={load}>Thử lại</button>
        </Empty>
      ) : !rows ? (
        <div aria-busy="true" aria-label="Đang tải" className="stack">
          <div className="podium">{[0, 1, 2].map((k) => <div key={k} className={`skel spot s${k}`} />)}</div>
          <div className="skel" style={{ height: 56 }} />
          <div className="skel" style={{ height: 56 }} />
        </div>
      ) : rows.length === 0 ? (
        <Empty icon={<Trophy size={28} />} title="Chưa ai ghi bài này — bạn là người đầu tiên?">
          <Link to="/" className="btn sm">Ghi tạ ngay</Link>
        </Empty>
      ) : (
        <>
          <ol className="podium" aria-label="Top 3">
            {p2 && <Spot row={p2} rank={2} mine={p2.uid === user?.uid} />}
            {p1 && <Spot row={p1} rank={1} mine={p1.uid === user?.uid} />}
            {p3 && <Spot row={p3} rank={3} mine={p3.uid === user?.uid} />}
          </ol>
          {rows.length > 3 && (
            <ol className="ranks">
              {rows.slice(3).map((r, k) => (
                <li key={r.uid} className={`rankrow${r.uid === user?.uid ? " mine" : ""}`}>
                  <span className="num rnum">{k + 4}</span>
                  <Avatar name={r.nickname} size={36} />
                  <span className="rname">{r.nickname}</span>
                  <span className="num rkg">{fmtKg(r.kg)} kg</span>
                </li>
              ))}
            </ol>
          )}
          {me && (
            <div className="rankrow me" aria-label="Hạng của bạn">
              <span className="num rnum">#{me.rank}</span>
              <span className="rname">Hạng của bạn</span>
              <span className="num rkg">{fmtKg(me.kg)} kg</span>
            </div>
          )}
        </>
      )}
    </main>
  );
}

function Spot({ row, rank, mine }: { row: BoardEntry; rank: 1 | 2 | 3; mine: boolean }) {
  return (
    <li className={`spot s${rank}${mine ? " mine" : ""}`}>
      {rank === 1 && <Crown size={20} className="crown" aria-hidden />}
      <span className="medal num">#{rank}</span>
      <Avatar name={row.nickname} size={rank === 1 ? 52 : 42} />
      <span className="sname">{row.nickname}{mine ? " (bạn)" : ""}</span>
      <span className="num skg">{fmtKg(row.kg)}<small> kg</small></span>
    </li>
  );
}
