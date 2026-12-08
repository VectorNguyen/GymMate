# Spec — Tập Gym Dễ Hiểu (GymMate)

Phiên bản 1.0 · 2026-12-08 · Chủ dự án: Vector

## 1. Vì sao làm

Bạn bè mới đi tập hay hỏi Vector: tuần tập mấy buổi, chia nhóm cơ sao, tập bài gì, làm sao cho đúng.
Mỗi người phải tư vấn lại từ đầu. Web này làm thay phần đó: trả lời 4 câu → có lịch tuần,
bấm vào từng ngày → nhóm cơ → bài → cách tập đúng. Gửi một đường link là xong.

## 2. Người dùng

- Người mới tập gym (0–6 tháng), dùng điện thoại, tiếng Việt.
- Vector: gửi link lịch cho bạn bè, tự duyệt nội dung bài tập.

## 3. Mục tiêu / Không làm / Thất bại nếu

**Mục tiêu**
- Thư viện bài tập theo nhóm cơ, nhóm lớn chia vùng nhỏ (ngực trên/giữa/dưới, lưng xô/giữa/dưới, vai trước/giữa/sau…).
- Lịch tuần gợi ý từ 4 lựa chọn: số buổi/tuần, phần ưu tiên, mục tiêu, dụng cụ.
- Link chia sẻ lịch (mở lại đúng lịch đó).
- Đổi bài tương đương khi máy bận / không có dụng cụ.
- Chế độ "Tập hôm nay": tích set, đồng hồ nghỉ, ghi kg × rep, gợi ý tăng tạ.
- Bản đồ cơ thể: bấm vào cơ để xem bài; tô màu cơ đã tập trong 7 ngày.
- Trang kiến thức nền: khởi động, set/rep, tăng tiến, cardio, ăn uống, thuật ngữ.
- Sao lưu / khôi phục dữ liệu ghi tạ bằng mã chép-dán hoặc file.
- Cài lên màn hình chính, dùng được khi mất mạng.

**Không làm (bản này)**: đăng nhập, đồng bộ nhiều máy, mạng xã hội, AI hỏi đáp, tính calo chi tiết.

**Thất bại nếu**: hướng dẫn sai kỹ thuật gây chấn thương; người mới mở ra thấy rối, phải hỏi lại Vector;
mất dữ liệu ghi tạ mà không có cách sao lưu.

## 4. Ràng buộc

- Web tĩnh, không backend. Đăng trên GitHub Pages (repo public `VectorNguyen/GymMate`).
- Dữ liệu cá nhân (ghi tạ, lịch đã chọn) chỉ ở localStorage của từng máy.
- Ảnh minh hoạ: bộ free-exercise-db (Unlicense) — tải về đặt trong repo, không hotlink.
  Video: link tìm kiếm YouTube theo tên tiếng Anh của bài (mở tab mới).
- Nội dung do AI tổng hợp từ kiến thức phổ biến → có dòng "Vector đã duyệt / chưa duyệt" và lời nhắc an toàn.
- Mobile-first (iPhone 390×844), tiếng Việt, chữ ≥ 16px cho nội dung chính.

## 5. Mô hình dữ liệu

- `Muscle` (nhóm lớn) → `Region` (vùng nhỏ). Ví dụ `chest` → `chest-upper`, `chest-mid`, `chest-lower`.
- `Exercise`: id, tên VN, tên EN, vùng chính, vùng phụ, dụng cụ (`gym` | `dumbbell` | `body`),
  độ khó (1–3), bước làm, lưu ý, lỗi hay gặp, ảnh, các bài thay thế.
- `Template` (kiểu chia lịch): danh sách 7 ngày, mỗi ngày là danh sách "ô" theo vùng cơ.
- `Plan` = template + lựa chọn người dùng → bài cụ thể cho từng ô, set × rep theo mục tiêu.
  Mã hoá vào URL `#/lich?d=4&p=lower&g=tone&e=gym&s=...` để chia sẻ.
- `LogEntry`: ngày, exerciseId, các set {kg, reps}.

## 6. Quy tắc gợi ý lịch

| Buổi/tuần | Kiểu chia |
|---|---|
| 2–3 | Toàn thân (A/B xen kẽ) |
| 4 | Trên – Dưới ×2 (ưu tiên thân dưới → lịch mông–đùi) |
| 5 | Trên – Dưới – Đẩy – Kéo – Chân |
| 6 | Đẩy – Kéo – Chân ×2 (lịch của Vector) |

- Phần ưu tiên: thêm 1–2 ô cho nhóm được ưu tiên, bớt ô ở nhóm còn lại.
- Mục tiêu: **Tăng cơ** 3–4 set × 8–12, nghỉ 90 giây; **Săn chắc/giảm mỡ** 3 set × 12–15, nghỉ 60 giây, thêm 15–20 phút cardio cuối buổi.
- Dụng cụ: chỉ chọn bài có dụng cụ phù hợp (gym ⊇ tạ đơn ⊇ thân người).
- Mỗi ngày tối đa 6–7 bài. Bài compound đứng trước.

## 7. Tiêu chí nghiệm thu

- AC-01 Trang chủ hỏi 4 câu, ra lịch 7 ngày trong 1 chạm.
- AC-02 Lịch thay đổi đúng theo số buổi; ngày nghỉ hiển thị "Nghỉ / cardio nhẹ".
- AC-03 Chọn "dụng cụ: ở nhà" → mọi bài trong lịch là bài không cần máy.
- AC-04 Link chia sẻ mở lại đúng lịch (kể cả bài đã đổi).
- AC-05 Ngày → nhóm cơ → bài → trang chi tiết có ảnh, bước làm, lưu ý, lỗi hay gặp, link video.
- AC-06 "Đổi bài" chỉ đưa bài cùng vùng cơ và hợp dụng cụ.
- AC-07 Thư viện lọc theo nhóm cơ, vùng, dụng cụ; tìm được bằng tên VN, EN, tên lóng.
- AC-08 Tập hôm nay: tích set, đồng hồ nghỉ đếm ngược, lưu kg × rep; mở lại thấy lần trước + gợi ý tăng.
- AC-09 Bản đồ cơ thể trước/sau bấm được; cơ tập trong 7 ngày được tô màu.
- AC-10 Sao lưu ra mã/file và khôi phục lại đúng dữ liệu.
- AC-11 Sau khi mở 1 lần, tắt mạng vẫn mở được app.
- AC-12 Không có chữ tràn ngang ở 360px.
