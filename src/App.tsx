import { useEffect } from "react";
import { HashRouter, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { CalendarDays, Dumbbell, NotebookPen, Trophy } from "lucide-react";
import { AppState } from "./state";
import PlanScreen from "./screens/PlanScreen";
import DayScreen from "./screens/DayScreen";
import ExerciseScreen from "./screens/ExerciseScreen";
import LibraryScreen from "./screens/LibraryScreen";
import WorkoutScreen from "./screens/WorkoutScreen";
import LeaderboardScreen from "./screens/LeaderboardScreen";
import JournalScreen from "./screens/JournalScreen";
import NicknameScreen from "./screens/NicknameScreen";
import PlanSync from "./screens/PlanSync";
import { SessionProvider } from "./data/session";
import CustomWeekScreen from "./screens/CustomWeekScreen";
import CustomDayScreen from "./screens/CustomDayScreen";

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const TABS = [
  { to: "/", label: "Lịch", icon: CalendarDays, end: true },
  { to: "/bai-tap", label: "Bài tập", icon: Dumbbell },
  { to: "/xep-hang", label: "Xếp hạng", icon: Trophy },
  { to: "/nhat-ky", label: "Nhật ký", icon: NotebookPen },
];

export default function App() {
  return (
    <HashRouter>
      <SessionProvider>
      <AppState>
        <ScrollTop />
        <PlanSync />
        <Routes>
          <Route path="/" element={<PlanScreen />} />
          <Route path="/ngay/:i" element={<DayScreen />} />
          <Route path="/tap/:i" element={<WorkoutScreen />} />
          <Route path="/bai/:id" element={<ExerciseScreen />} />
          <Route path="/bai-tap" element={<LibraryScreen />} />
          <Route path="/xep-hang" element={<LeaderboardScreen />} />
          <Route path="/nhat-ky" element={<JournalScreen />} />
          <Route path="/biet-danh" element={<NicknameScreen />} />
          <Route path="/chinh-lich" element={<CustomWeekScreen />} />
          <Route path="/chinh-lich/:i" element={<CustomDayScreen />} />
          <Route path="*" element={<PlanScreen />} />
        </Routes>
        <nav className="tabbar" aria-label="Chuyển trang">
          {TABS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? "active" : "")}>
              <Icon size={22} aria-hidden /> {label}
            </NavLink>
          ))}
        </nav>
      </AppState>
      </SessionProvider>
    </HashRouter>
  );
}
