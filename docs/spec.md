# Spec — GymMate

Phiên bản 1.2 (Phase 1 — đã duyệt, bổ sung giao diện bảng xếp hạng) · 2026-12-08 · Chủ dự án: Vector

> Bản nháp v0 trên `main` chỉ là tham khảo bố cục và dữ liệu bài tập. Spec này thay thế mọi mô tả trong v0.

## 1. Vì sao làm

Bạn bè mới đi tập hay hỏi Vector: tuần tập mấy buổi, chia nhóm cơ sao, tập bài gì, làm sao cho đúng — mỗi người phải tư vấn lại từ đầu.
GymMate làm thay phần đó: trả lời 4 câu → có lịch tuần → bấm từng ngày → nhóm cơ → bài → cách tập đúng. Gửi một đường link là xong.
Thêm động lực tập: ghi tạ và xem mức tạ cao nhất của mọi người trên bảng xếp hạng chung.

## 2. Người dùng & phân quyền

| Vai trò | Ai | Được làm |
|---|---|---|
| Khách | Bất kỳ ai mở link, không đăng nhập | Xem lịch gợi ý, đổi bài, chia sẻ link lịch; xem thư viện bài; xem bảng xếp hạng |
| Thành viên | Đã đăng nhập Google | Mọi quyền của khách + lưu lịch vào tài khoản, ghi/sửa/xoá set của **chính mình**, bật/tắt hiện trên bảng, đổi biệt danh, xoá tài khoản |

- Không có vai trò quản trị trong bản này (quyết định "không kiểm duyệt", câu 8).
- Thành viên **không bao giờ** đọc được nhật ký chi tiết của người khác; chỉ thấy dòng kết quả trên bảng xếp hạng.

## 3. Các quyết định đã chốt (Phase 1)

| # | Câu hỏi | Chốt |
|---|---|---|
| 1–2 | Dữ liệu lưu ở đâu | **Cloud** — nhật ký và bảng xếp hạng đều lưu online (không dùng localStorage làm nơi lưu chính) |
| 3 | Ai xem kết quả của ai | **Công khai** cho cả web |
| 4 | Đăng nhập | **Google**, chỉ khi bắt đầu ghi tạ; xem không cần đăng nhập |
| 5 | Xếp hạng theo | **Chỉ số kg cao nhất từng ghi** — không tính, không hiện số rep |
| 6 | Bài trên bảng | 6 bài: Chest Press (máy), Shoulder Press (máy), Leg Press (máy), Romanian Deadlift (tổng kg), Lat Pulldown (máy), Barbell Curl (tạ đòn, tổng kg) |
| 7 | Nam / nữ | **Một bảng chung**, không hỏi giới tính |
| — | Tên bài | **Tiếng Anh ở trên, tiếng Việt chú thích nhỏ ở dưới**, mọi nơi hiện tên bài |
| 8 | Kiểm duyệt | **Không kiểm duyệt** (ai khai gì hiện nấy) |
| 9 | Phạm vi MVP | Lịch gợi ý + đổi bài + link chia sẻ, thư viện bài, ghi tạ + đồng hồ nghỉ, bảng xếp hạng |
| 10 | Mất mạng | **Phải có mạng mới ghi được**; mất mạng thì khoá nút ghi và báo rõ |
| 11 | Nguồn PR | **Tự lấy từ nhật ký**; thành viên tắt được "Hiện tôi trên bảng xếp hạng" |
| 12 | Tên trên bảng | **Biệt danh tự đặt** (gợi ý từ tên Google, sửa được); không hiện ảnh/email Google |
| 13 | Lưu lịch đang theo | **Trong link** khi chưa đăng nhập; **trong tài khoản** khi đã đăng nhập |
| 14 | Sửa / xoá | Sửa, xoá từng set bất kỳ lúc nào (bảng tự cập nhật); **xoá tài khoản** xoá toàn bộ dữ liệu |
| 15 | Nội dung bài tập & kiến thức | **Trong code** (nội dung thật do Vector duyệt, không phải mock data) |
| 16 | Khoảng thời gian bảng | Hai tab: **Mọi thời điểm** và **Tháng này** (reset đầu tháng, giờ Việt Nam) |
| 19 | Tự chỉnh lịch | Nút "Tự chỉnh lịch này": chép lịch gợi ý thành lịch của tôi; bật/tắt từng ngày, chọn nhóm cơ → gợi ý bài, tự thêm/bớt/đổi thứ tự bài (tối đa 12 bài/buổi), đặt tên buổi; "Dùng lại lịch gợi ý" để quay về. Lịch tự chỉnh đi theo link chia sẻ và lưu vào tài khoản như lịch gợi ý |
| 18 | Giao diện bảng | **Top 5**: bục vinh danh cho hạng 1–2–3 (hạng 1 to nhất ở giữa), hạng 4–5 là dòng bên dưới; chọn bài bằng thanh chọn ở trên; người tạ cao hơn đẩy người thấp hơn xuống (có hiệu ứng đổi chỗ) |
| 17 | Câu hỏi lịch gợi ý | **4 câu**: số buổi/tuần (2–6), ưu tiên (cân đối / thân trên / mông–đùi), mục tiêu (tăng cơ / săn chắc–giảm mỡ), tập ở đâu (phòng gym / tạ đơn / ở nhà) |

## 4. Phạm vi

**Trong MVP**
1. Lịch gợi ý theo 4 câu, xem tuần → ngày → nhóm cơ → bài → chi tiết bài.
2. Đổi bài tương đương (cùng vùng cơ, hợp dụng cụ).
3. Link chia sẻ lịch (mở lại đúng lịch, kể cả bài đã đổi).
4. Thư viện bài tập theo nhóm cơ và vùng nhỏ; tìm kiếm tên Anh/Việt/không dấu; lọc dụng cụ.
5. Trang chi tiết bài: ảnh minh hoạ, cơ chính/phụ, các bước, lưu ý, lỗi hay gặp, link video.
6. Đăng nhập Google, đặt biệt danh, bật/tắt hiện trên bảng.
7. "Tập hôm nay": ghi kg × rep từng set, đồng hồ nghỉ, hiện lần trước + gợi ý tăng tạ.
8. Nhật ký cá nhân: xem lịch sử, sửa/xoá set.
9. Bảng xếp hạng 6 bài, 2 tab thời gian.
10. Xoá tài khoản.

**Để bản sau**: bản đồ cơ thể, trang kiến thức nền, dùng offline / cài như app, xếp hạng theo cân nặng, kiểm duyệt.

**Không làm**: nhóm/bạn bè/theo dõi, bình luận, AI hỏi đáp, tính calo.

## 5. Luồng chính

1. **Khách nhận link** → mở trang Lịch (đã điền sẵn lịch được chia sẻ) → bấm Thứ 2 → thấy nhóm cơ và các bài → bấm một bài → xem cách tập.
2. **Tự tạo lịch** → trả lời 4 câu → lịch 7 ngày hiện ngay → đổi bài không hợp → "Gửi lịch này".
3. **Ghi tạ lần đầu** → bấm "Tập hôm nay" → yêu cầu đăng nhập Google → đặt biệt danh (gợi ý sẵn) → quay lại đúng buổi tập → nhập kg × rep, tích set → đồng hồ nghỉ chạy.
4. **Lên bảng** → set nặng nhất của 6 bài tự cập nhật bảng xếp hạng (nếu đang bật hiện trên bảng).
5. **Xem bảng** → chọn bài → tab Mọi thời điểm / Tháng này → thấy hạng, biệt danh, số kg.

## 6. Quy tắc nghiệp vụ

- **Lịch gợi ý** (giữ từ v0): 2 buổi → toàn thân A/B; 3 → toàn thân; 4 → trên–dưới ×2; 5 → trên–dưới–đẩy–kéo–chân; 6 → đẩy–kéo–chân ×2 (lịch của Vector). "Ở nhà" + 5–6 buổi dùng lịch ở nhà riêng. Chủ nhật nghỉ.
  Ưu tiên thêm/bớt ô bài theo nhóm. Tăng cơ: 3–4 × 8–12, nghỉ 90s; săn chắc: 3 × 12–15, nghỉ 60s + cardio cuối buổi. Bài nhiều khớp xếp trước.
- **PR của một người cho một bài** = số kg lớn nhất từng ghi ở bài đó; ngày đạt = lần đầu tiên ghi được mức kg đó.
- **Xếp hạng**: kg giảm dần; bằng kg thì ai đạt trước đứng trên. Mỗi người tối đa một dòng mỗi bài. Mỗi dòng chỉ hiện: hạng, ảnh chữ cái đầu của biệt danh, biệt danh, số kg.
- **Hiển thị**: chỉ hiện top 5 mỗi bài. Thành viên đăng nhập mà ngoài top 5 thì có thêm một dòng "Hạng của bạn: #12 — 45 kg" ở cuối (đề xuất của Claude). Khi có kết quả mới làm đổi hạng, các dòng trượt sang vị trí mới (tắt khi người dùng chọn giảm chuyển động).
- **Tháng này**: chỉ tính set có ngày tập trong tháng hiện tại (giờ Asia/Ho_Chi_Minh).
- **Sửa/xoá set** → PR và bảng tính lại ngay.
- **Tắt hiện trên bảng** → mọi dòng của người đó biến mất khỏi bảng (dữ liệu vẫn giữ).
- **Biệt danh**: 2–24 ký tự, không trùng (không phân biệt hoa thường).
- **Giới hạn nhập** (chống gõ nhầm, không phải kiểm duyệt): kg 0–500, bước 0,5; rep 1–100; ngày không ở tương lai.
- **Bảng có dòng nhắc**: số liệu do người dùng tự ghi; máy mỗi phòng gym khác nhau, chỉ để tham khảo. Chỗ ghi tạ có nhắc an toàn (đúng tư thế, có người đỡ khi nặng).

## 7. Chống xung đột dữ liệu & mất mạng

- Mỗi set là một bản ghi riêng, mã do máy tạo (UUID) → bấm hai lần hay gửi lại không bị nhân đôi.
- Hai máy cùng sửa: mỗi set độc lập, chỉ set được sửa bị ảnh hưởng; lần lưu sau cùng thắng cho chính set đó.
- **Không có mạng**: nút tích set bị khoá, hiện "Chưa có mạng — chưa lưu được"; số đã gõ trong ô vẫn giữ trên màn hình để lưu khi có mạng lại.
- Lưu thất bại (lỗi mạng giữa chừng): set không được đánh dấu xong, hiện lỗi và nút thử lại. Không bao giờ hiện "đã lưu" khi chưa lưu.
- Mỗi người chỉ đọc/ghi được set của mình (kiểm tra phía máy chủ, không chỉ ẩn trên giao diện).

## 8. Edge cases

- Mở link chia sẻ hỏng / thiếu tham số → dùng lịch mặc định, báo nhẹ "Link không đúng, đang hiện lịch mặc định".
- Link chia sẻ có bài đổi không hợp dụng cụ → bỏ bài đổi, dùng bài gợi ý.
- Thành viên đã có lịch trong tài khoản mở link của bạn → hỏi "Dùng lịch này thay lịch của bạn?" thay vì tự ghi đè.
- Đăng nhập bị huỷ giữa chừng → quay lại trang trước, không mất gì.
- Bài chưa có ai ghi trên bảng → trạng thái trống "Chưa ai ghi bài này — bạn là người đầu tiên?".
- Xoá tài khoản → xác nhận 2 bước; xoá hết set, hồ sơ, dòng trên bảng; đăng xuất.
- Ngày ghi set theo giờ máy người dùng; tháng của bảng theo giờ Việt Nam.

## 9. Ràng buộc

- Mobile-first (iPhone 390×844, không tràn ngang ở 360px), tiếng Việt cho giao diện.
- Ảnh minh hoạ: free-exercise-db (Unlicense), đặt trong repo; video: link tìm YouTube.
- Nội dung bài tập do AI tổng hợp → Vector đọc duyệt trước khi công bố.
- Supabase đã hết slot project miễn phí → không dùng. Hướng đề xuất: Firebase (Firestore + Google Auth) trên tài khoản Firebase sẵn có của Vector; chốt ở Phase 3.
- Công cụ, backend và nơi deploy chốt ở Phase 3.

## 10. Tiêu chí nghiệm thu

| ID | Tiêu chí |
|---|---|
| AC-01 | Khách trả lời 4 câu → thấy lịch 7 ngày; số buổi tập đúng bằng số đã chọn, Chủ nhật nghỉ |
| AC-02 | Chọn "ở nhà" → mọi bài trong lịch không cần dụng cụ; chọn "tạ đơn" → không có bài cần máy |
| AC-03 | Bấm một ngày → bài chia theo nhóm cơ, mỗi bài có set × rep và thời gian nghỉ |
| AC-04 | "Đổi bài" chỉ đưa bài cùng vùng cơ, hợp dụng cụ, chưa có trong ngày; có nút trả về bài gợi ý |
| AC-05 | Link chia sẻ mở trên máy khác cho ra đúng lịch, kể cả bài đã đổi; link hỏng → lịch mặc định + thông báo |
| AC-06 | Mọi chỗ hiện tên bài: tên tiếng Anh ở trên, tiếng Việt nhỏ ở dưới |
| AC-07 | Trang chi tiết bài có ảnh, cơ chính/phụ, các bước, lưu ý, lỗi hay gặp, link video |
| AC-08 | Thư viện lọc theo nhóm cơ → vùng cơ → dụng cụ; tìm được bằng tên Anh, Việt có dấu và không dấu |
| AC-09 | Bấm "Tập hôm nay" khi chưa đăng nhập → đăng nhập Google → đặt biệt danh → quay lại đúng buổi tập |
| AC-10 | Biệt danh trùng (không phân biệt hoa thường) hoặc ngoài 2–24 ký tự bị từ chối với thông báo rõ |
| AC-11 | Tích một set → set được lưu trên cloud; tải lại trang hoặc mở máy khác cùng tài khoản vẫn thấy |
| AC-12 | Bấm tích hai lần / gửi lại không tạo set trùng |
| AC-13 | Mất mạng → nút tích khoá, hiện "Chưa có mạng"; có mạng lại → tích được; lỗi lưu không bao giờ hiện như đã lưu |
| AC-14 | Sau khi tích set có thời gian nghỉ, đồng hồ đếm ngược chạy, có +30s và tắt; hết giờ báo hiệu |
| AC-15 | Mở lại một bài đã tập → thấy kg × rep lần trước và gợi ý tăng tạ / thêm rep |
| AC-16 | Nhật ký: xem lịch sử theo ngày, sửa và xoá được từng set |
| AC-17 | Set nặng nhất của 6 bài tự lên bảng; sửa/xoá set → bảng tính lại |
| AC-18 | Bảng xếp hạng: chọn bài, tab Mọi thời điểm / Tháng này; xếp theo kg (bằng kg → ai đạt trước), không hiện rep; mỗi người một dòng mỗi bài; chỉ hiện top 5 — hạng 1–3 trên bục vinh danh (hạng 1 lớn nhất), hạng 4–5 dạng dòng |
| AC-27 | Tự chỉnh lịch: bật/tắt ngày, chọn nhóm cơ → thêm bài gợi ý đúng nhóm và hợp dụng cụ, thêm/bớt/đổi thứ tự bài; link chia sẻ mở ra đúng lịch tự chỉnh |
| AC-26 | Thành viên ngoài top 5 thấy thêm dòng "Hạng của bạn"; kết quả mới vượt người khác → thứ tự cập nhật và người bị vượt tụt xuống |
| AC-19 | Tắt "Hiện tôi trên bảng" → biến mất khỏi mọi bảng; bật lại → hiện lại |
| AC-20 | Khách xem được bảng xếp hạng mà không cần đăng nhập |
| AC-21 | Không người dùng nào đọc hoặc sửa được set của người khác (kiểm tra bằng test phía máy chủ) |
| AC-22 | Nhập kg ngoài 0–500, rep ngoài 1–100 bị chặn với thông báo |
| AC-23 | Xoá tài khoản (xác nhận 2 bước) → không còn set, hồ sơ, dòng trên bảng; đã đăng xuất |
| AC-24 | Lưu lịch: chưa đăng nhập → nằm trong link; đã đăng nhập → máy khác cùng tài khoản thấy đúng lịch; mở link của người khác thì hỏi trước khi thay |
| AC-25 | Không có chữ hay phần tử tràn ngang ở màn 360px; chữ nội dung ≥ 16px |
