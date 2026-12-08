# Plan — Tập Gym Dễ Hiểu

Mỗi task là một phần giao được, có test, có thể giao cho một phiên chat sạch.

| # | Task | Tệp chính | Kiểm tra |
|---|------|-----------|----------|
| 1 | Khung dự án: Vite + React + TS, HashRouter, design tokens, PWA | `vite.config.ts`, `src/main.tsx`, `src/index.css` | build chạy |
| 2 | Thư viện cơ + bài tập (dữ liệu tiếng Việt) + ảnh | `src/data/muscles.ts`, `src/data/exercises.ts`, `public/ex/*` | test: mọi bài có vùng hợp lệ, có ảnh, bài thay thế tồn tại |
| 3 | Bộ sinh lịch + mã hoá link | `src/lib/plan.ts` | test AC-02, AC-03, AC-04, AC-06 |
| 4 | Màn Lịch (trang chủ): 4 câu hỏi → lịch 7 ngày → ngày → nhóm cơ → bài | `src/screens/Plan.tsx`, `Day.tsx` | AC-01 |
| 5 | Trang chi tiết bài + đổi bài | `src/screens/Exercise.tsx` | AC-05, AC-06 |
| 6 | Thư viện + tìm kiếm + bộ lọc | `src/screens/Library.tsx` | AC-07 |
| 7 | Ghi tạ (localStorage) + Tập hôm nay + đồng hồ nghỉ | `src/lib/log.ts`, `src/screens/Workout.tsx` | test log, AC-08 |
| 8 | Bản đồ cơ thể | `src/ui/BodyMap.tsx`, `src/screens/Body.tsx` | AC-09 |
| 9 | Sao lưu / khôi phục | `src/screens/Me.tsx` | test AC-10 |
| 10 | Trang kiến thức | `src/screens/Learn.tsx`, `src/data/learn.ts` | đọc duyệt |
| 11 | CI + deploy GitHub Pages | `.github/workflows/deploy.yml` | AC-11, AC-12 |
