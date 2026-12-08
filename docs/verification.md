# Kiểm thử — GymMate

Đối chiếu từng tiêu chí nghiệm thu trong `docs/spec.md` với bằng chứng chạy được.
Lệnh: `npm test` (logic), `npm run test:emulator` (luật + luồng thật trên bộ giả lập Firebase, chạy trong CI job `emulator`).

| AC | Bằng chứng | Trạng thái |
|---|---|---|
| AC-01 | `tests/plan.test.ts` › số buổi tập đúng với lựa chọn | ✅ tự động |
| AC-02 | `tests/plan.test.ts` › mọi bài hợp dụng cụ; ở nhà chỉ bài không dụng cụ | ✅ tự động |
| AC-03 | Màn Ngày nhóm bài theo nhóm cơ, có set × rep, nghỉ — kiểm bằng trình duyệt (Playwright, khung iPhone 12) | ✅ tay |
| AC-04 | `tests/plan.test.ts` › bài thay thế cùng vùng, hợp dụng cụ | ✅ tự động |
| AC-05 | `tests/plan.test.ts` › encode → decode; link hỏng bị từ chối | ✅ tự động |
| AC-06 | Component `ExName` dùng ở mọi danh sách bài (EN trên, VN dưới) | ✅ tay |
| AC-07 | `tests/plan.test.ts` › mỗi bài có đủ 2 ảnh, có bước làm và lưu ý | ✅ tự động |
| AC-08 | Thư viện lọc nhóm → vùng → dụng cụ; tìm không dấu (`tests/format.test.ts` › fold) | ✅ tự động + tay |
| AC-09 | `tests/emulator/api.test.ts` › đặt biệt danh | ✅ giả lập · ⏳ đăng nhập Google thật chờ cấu hình Firebase |
| AC-10 | `tests/pr.test.ts` › biệt danh 2–24; `api.test.ts` › trùng bị từ chối; `rules.test.ts` › giữ chỗ biệt danh | ✅ tự động |
| AC-11 | `api.test.ts` › ghi set lên cloud, đọc lại được | ✅ giả lập |
| AC-12 | `api.test.ts` › gửi lại cùng id không nhân đôi | ✅ giả lập |
| AC-13 | `api.ts` › `online()` báo OfflineError khi mất mạng / quá 12 giây; nút ✓ khoá khi `navigator.onLine = false` | ✅ code · ⏳ thử trên iPhone |
| AC-14 | Đồng hồ nghỉ chạy sau khi tích set (Playwright) | ✅ tay |
| AC-15 | `tests/format.test.ts` › gợi ý tăng tạ | ✅ tự động |
| AC-16 | Nhật ký: sửa/xoá set (`api.test.ts` › xoá set → bảng tính lại) | ✅ giả lập |
| AC-17 | `api.test.ts` › ghi set → lên bảng; xoá → tính lại | ✅ giả lập |
| AC-18 | `tests/pr.test.ts` › xếp kg, bằng kg ai đạt trước; `api.test.ts` › top 5 | ✅ tự động |
| AC-19 | `api.test.ts` › tắt hiện trên bảng → biến mất, bật lại → hiện lại | ✅ giả lập |
| AC-20 | `rules.test.ts` › khách xem được bảng | ✅ giả lập |
| AC-21 | `rules.test.ts` › người khác không đọc, sửa, xoá được set | ✅ giả lập |
| AC-22 | `tests/pr.test.ts` › chặn số ngoài giới hạn; `rules.test.ts` › chặn số liệu sai ở máy chủ | ✅ tự động |
| AC-23 | `api.test.ts` › xoá tài khoản xoá hết set, hồ sơ, dòng trên bảng, trả lại biệt danh | ✅ giả lập |
| AC-24 | `PlanSync` lưu/nạp lịch theo tài khoản; link của người khác → hỏi trước | ✅ code · ⏳ thử với tài khoản thật |
| AC-25 | Không tràn ngang ở 360px (Playwright quét mọi màn) | ✅ tay |
| AC-26 | `api.test.ts` › hạng của tôi = số người nặng hơn + 1 | ✅ giả lập |
| AC-27 | `tests/custom.test.ts` › tự chỉnh lịch, gợi ý theo nhóm, link chia sẻ | ✅ tự động |

## Còn phải thử tay khi có Firebase thật (trên iPhone)

1. Đăng nhập Google từ Safari (và từ link mở trong Zalo/Messenger → web báo mở bằng Safari).
2. Ghi 1 set → mở máy khác cùng tài khoản thấy set đó.
3. Bật chế độ máy bay → nút ✓ khoá, báo "Chưa có mạng".
4. Bảng xếp hạng hiện đúng sau khi 2–3 tài khoản ghi.
5. Xoá tài khoản xong đăng nhập lại → hồ sơ trống.
