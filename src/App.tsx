import { useEffect } from "react";
import { HashRouter, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { BookOpen, CalendarDays, Dumbbell, PersonStanding, NotebookPen } from "lucide-react";
import { AppState } from "./state";
import PlanScreen from "./screens/PlanScreen";
import DayScreen from "./screens/DayScreen";
import ExerciseScreen from "./screens/ExerciseScreen";
import LibraryScreen from "./screens/LibraryScreen";
import WorkoutScreen from "./screens/WorkoutScreen";
import BodyScreen from "./screens/BodyScreen";
import LearnScreen from "./screens/LearnScreen";
import MeScreen from "./screens/MeScreen";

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
  { to: "/co-the", label: "Cơ thể", icon: PersonStanding },
  { to: "/kien-thuc", label: "Kiến thức", icon: BookOpen },
  { to: "/toi", label: "Nhật ký", icon: NotebookPen },
];

export default function App() {
  return (
    <HashRouter>
      <AppState>
        <ScrollTop />
        <Routes>
          <Route path="/" element={<PlanScreen />} />
          <Route path="/ngay/:i" element={<DayScreen />} />
          <Route path="/tap/:i" element={<WorkoutScreen />} />
          <Route path="/bai/:id" element={<ExerciseScreen />} />
          <Route path="/bai-tap" element={<LibraryScreen />} />
          <Route path="/co-the" element={<BodyScreen />} />
          <Route path="/kien-thuc" element={<LearnScreen />} />
          <Route path="/toi" element={<MeScreen />} />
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
    </HashRouter>
  );
}
