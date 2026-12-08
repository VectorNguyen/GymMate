# Prompt Google Stitch — GymMate (Phase 2)

Cách dùng: tạo project **Mobile** trên Stitch, dán **Prompt 0** trước, sau đó dán lần lượt từng prompt màn hình (1 → 8).
Mỗi màn chốt xong mới sang màn tiếp. Xong hết, gửi link Stitch cho Claude.

---

## Prompt 0 — Bối cảnh + design system (dán đầu tiên)

```text
Design a mobile web app called "GymMate" for gym beginners in Vietnam. iPhone 12 frame (390×844). All UI text in Vietnamese.

What it does: user answers 4 questions and gets a weekly workout plan; taps a day → muscle groups → exercises → how to do each exercise correctly; logs weight × reps per set; sees a public leaderboard of the heaviest lifts.

Visual idea: a gym weight-plate rack. Each muscle group has the color of a bumper plate, shown as a small round "plate" icon (solid circle with a thin light inner ring):
- Ngực (chest) #D7263D red · Lưng (back) #1F5FBF blue · Vai (shoulders) #2E8B57 green
- Tay (arms) #E8701A orange · Chân & Mông (legs) #E0A800 yellow · Bụng (core) #2B2B2B charcoal · Cardio #0F9D9A teal
Base: white background #FFFFFF, surfaces #F4F4F1, lines #E3E3DE, text #141414, muted text #5F6266. Dark mode: background #111315, surface #1B1E21, text #F2F2EF.
Primary button: solid #141414 with white text, 12px radius, 48px tall. No purple, no gradients, no neon, no glassmorphism.
Typography: headings "Barlow Condensed" Bold (gym signage feel), body "Be Vietnam Pro" 16px. Big numbers (kg, reps, timer) in Barlow Condensed.
Exercise names ALWAYS shown as two lines: English name on top (bold, 16–17px), Vietnamese name below (small, 13–14px, muted). Example: "Lat Pulldown" / "Kéo xô máy".
Cards: 14px radius, surface color, no heavy shadows. Touch targets ≥ 44px. Generous spacing, clean and professional, like a well-made fitness app.
Bottom tab bar with 4 tabs: "Lịch" (calendar icon), "Bài tập" (dumbbell), "Xếp hạng" (trophy), "Nhật ký" (notebook).
```

---

## Prompt 1 — Lịch (trang chủ)

```text
Screen "Lịch" (home). Top: small muted line "GymMate · lịch tập cho người mới", big heading "Tuần này tập gì?".
A surface card with 4 questions, each a segmented control:
1 "Một tuần đi tập được mấy buổi?" → 2 · 3 · 4 · 5 · 6 (4 selected)
2 "Muốn ưu tiên phần nào?" → Cân đối · Thân trên · Mông · đùi
3 "Mục tiêu?" → Tăng cơ · Săn chắc · giảm mỡ
4 "Tập ở đâu?" → Phòng gym · Tạ đơn · Ở nhà
Below: heading "Trên – Dưới (4 buổi)" + one muted sentence explaining the split.
Weekly list of 7 rows (Thứ 2 → Chủ nhật). Training-day row: big weekday label on the left ("Thứ 2" in Barlow Condensed), day name ("Thân trên"), small plate icons + muscle group names, exercise count "7 bài", chevron. Rest-day row: dashed outline, "Nghỉ" + "Đi bộ, giãn cơ, ngủ đủ". Today's row has a 2px dark outline.
Bottom: primary button "▶ Tập hôm nay (Thứ 3)" and outline button "Gửi lịch này" (share icon).
Also show variants: a toast "Đã mở lịch được chia sẻ"; and a dialog "Dùng lịch này thay lịch của bạn?" with buttons "Dùng lịch này" / "Giữ lịch của tôi".
```

## Prompt 2 — Chi tiết ngày

```text
Screen "Ngày": back link "‹ Lịch tuần", small "Thứ 2", heading "Thân trên", muted "7 bài · tăng cơ · phòng gym". Full-width primary button "▶ Bắt đầu tập buổi này".
Exercises grouped by muscle group. Group header: large plate icon + group name ("Lưng") + sub-regions ("Xô · Lưng giữa").
Exercise row card: 72px square photo thumbnail, English name / Vietnamese name below, small muted "Xô · nghỉ 90s", and on the right a big "4×8–12" in Barlow Condensed. Under each card a small text button "⇄ Đổi bài".
Show the bottom sheet "Đổi Lat Pulldown": list of 3 alternative exercises (thumbnail, EN/VN names, "Phòng gym · dễ"), button "Trả về bài gợi ý ban đầu", button "Đóng".
```

## Prompt 3 — Chi tiết bài tập

```text
Screen "Chi tiết bài": back link. Large 3:2 photo of the exercise on white (two frames that alternate to show the movement), tiny caption "Ảnh: free-exercise-db".
Title "Lat Pulldown" (big), subtitle "Kéo xô máy". Chips row: green/blue plate "Xô", "Phòng gym", "Độ khó: Dễ". Muted "Cơ phụ: Tay trước, Lưng giữa".
Section "Cách làm": numbered steps with round number badges (1–4).
Green-tinted box "Lưu ý để tập đúng" (lightbulb icon) with bullets. Red-tinted box "Lỗi hay gặp" (warning icon) with bullets.
Section "Xem video": two full-width outline buttons "Xem video hướng dẫn tiếng Việt ↗" and "Xem video tiếng Anh ↗".
Section "Bài khác cùng tập xô": 2–3 exercise rows. Footer small safety note.
```

## Prompt 4 — Thư viện bài tập

```text
Screen "Bài tập" (library): heading "Thư viện bài tập", muted "77 bài, chia theo nhóm cơ và từng vùng nhỏ".
Search field "Tìm: kéo xô, hip thrust, mông…".
Three horizontal chip rows: muscle groups with plate icons (Tất cả · Ngực · Lưng · Vai · Tay · Chân & Mông · Bụng · Cardio), sub-regions of the selected group (Cả nhóm · Ngực trên · Ngực giữa · Ngực dưới), equipment (Có máy (tất cả) · Chỉ tạ đơn · Ở nhà). Selected chip = solid dark.
Results grouped by sub-region: header with plate + "Ngực trên" + one-line hint, then exercise rows (thumbnail, EN name, VN name · equipment).
Also show: loading state with skeleton rows; empty state "Không có bài nào khớp" + hint to remove filters.
```

## Prompt 5 — Tập hôm nay (ghi tạ)

```text
Screen "Tập hôm nay": back link "‹ Thứ 2", muted "Tập hôm nay · 08/12/2026", heading "Thân trên", small helper text.
One card per exercise: thumbnail + "Bài 1" + EN/VN name + "4 set × 8–12 · nghỉ 90s". Muted line "Lần trước (05/12): 40kg×12 · 40kg×11". Green line "↗ Lần trước đạt 12 rep mọi set — thử 42,5 kg."
Set table: columns Set | kg | rep | ✓. Each row: big set number, two large numeric inputs, square check button (done = solid green with white check). Button "+ Thêm set".
Small safety note near logging: "Tạ nặng: giữ đúng tư thế, nhờ người đỡ."
Floating rest timer bar above the tab bar (dark, rounded): timer icon, big "1:29", "+30s" button, close ×, thin teal progress line.
Also show states: offline banner "Chưa có mạng — chưa lưu được" with check buttons disabled; save error inline "Lưu thất bại · Thử lại".
```

## Prompt 6 — Bảng xếp hạng

```text
Screen "Xếp hạng" (leaderboard): heading "Bảng xếp hạng", muted "Xếp theo số kg cao nhất · số liệu tự ghi, máy mỗi phòng khác nhau".
Exercise selector: horizontal chips with EN name + VN small: Chest Press / Đẩy ngực máy · Shoulder Press / Đẩy vai máy · Leg Press / Đạp đùi máy · Romanian Deadlift · Lat Pulldown / Kéo xô máy · Barbell Curl / Cuốn tạ đòn.
Segmented tabs: "Mọi thời điểm" · "Tháng này".
TOP 5 ONLY. A podium for ranks 1–2–3: rank 1 in the center, tallest and largest (gold accent #E0A800 with crown), rank 2 on the left (silver #A7ADB4), rank 3 on the right (bronze #B87333). Each podium spot: round avatar with the nickname's initial, nickname, big "80 kg" in Barlow Condensed. No reps, no dates — only rank, initial avatar, nickname and kg.
Below the podium: rows for rank 4 and 5 (rank number, initial avatar, nickname, "57,5 kg").
Pinned bottom row highlighted: "Hạng của bạn: #12 · 45 kg".
Also show: empty state "Chưa ai ghi bài này — bạn là người đầu tiên?" with button "Ghi tạ ngay"; loading skeleton podium.
```

## Prompt 7 — Đăng nhập + đặt biệt danh

```text
Two screens.
(a) Bottom sheet "Đăng nhập để ghi tạ": short text "Nhật ký lưu trên tài khoản, đổi máy vẫn còn. Xem lịch và bảng xếp hạng không cần đăng nhập.", white "Tiếp tục với Google" button with Google logo, text button "Để sau".
(b) Screen "Đặt biệt danh": heading "Bạn muốn hiện tên gì trên bảng xếp hạng?", text input prefilled "Vector", helper "2–24 ký tự, không trùng người khác", error state "Biệt danh đã có người dùng", toggle "Hiện tôi trên bảng xếp hạng" (on), primary button "Lưu và bắt đầu tập".
```

## Prompt 8 — Nhật ký + hồ sơ

```text
Screen "Nhật ký": header with initial avatar + nickname "Vector" + small "Đăng nhập bằng Google".
Card "Hồ sơ": nickname with "Sửa" button, toggle "Hiện tôi trên bảng xếp hạng".
Section "Lịch sử tập": collapsible cards per day "05/12/2026 · 6 bài · 22 set"; expanded shows exercise EN/VN names and sets "40kg×12 · 40kg×11", each set has edit (pencil) and delete (trash) icons.
Bottom sheet "Sửa set": kg and rep inputs, "Lưu", "Xoá set" (red text).
Section "Tài khoản": "Đăng xuất" outline button and red text button "Xoá tài khoản". Confirmation dialog (2 steps): "Xoá tài khoản và toàn bộ dữ liệu? Không hoàn tác được." → type "XOA" to confirm.
Also show empty state "Chưa có buổi tập nào" with button "Mở lịch tập".
```
