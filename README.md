# GymMate — Tập gym dễ hiểu

Web cho người mới đi tập: trả lời 4 câu hỏi (số buổi/tuần, phần muốn ưu tiên, mục tiêu, dụng cụ) là có **lịch tuần**.
Bấm vào từng ngày → nhóm cơ → bài tập → cách tập đúng, lỗi hay gặp, ảnh minh hoạ và link video.

**Dùng thử:** https://vectornguyen.github.io/GymMate/

## Có gì

- **Lịch gợi ý**: toàn thân, trên–dưới, đẩy–kéo–chân… tự chọn theo số buổi; ưu tiên thân trên hoặc mông–đùi; tăng cơ hoặc săn chắc (thêm cardio); phòng gym / tạ đơn / ở nhà.
- **Gửi lịch bằng một đường link** — bạn bè mở ra thấy đúng lịch đó, kể cả bài đã đổi.
- **Đổi bài** khi máy bận hoặc không có dụng cụ: chỉ gợi ý bài cùng vùng cơ.
- **Thư viện ~77 bài**, chia theo nhóm cơ và vùng nhỏ (ngực trên/giữa/dưới, xô/lưng giữa/lưng dưới, vai trước/giữa/sau…), tìm bằng tên Việt, Anh hoặc tên lóng.
- **Tập hôm nay**: nhập kg × rep, tích từng set, đồng hồ nghỉ tự chạy, gợi ý tăng tạ từ lần trước.
- **Bản đồ cơ thể**: bấm vào cơ để xem bài; cơ đã tập trong 7 ngày được tô màu.
- **Kiến thức nền** và từ điển thuật ngữ phòng gym.
- **Không cần đăng nhập**: nhật ký nằm trong trình duyệt của từng người; có sao lưu / khôi phục bằng mã hoặc file.
- **Cài như app** (Thêm vào Màn hình chính) và dùng được khi mất mạng.

## Quy trình

Làm theo Spec-Driven Development: `docs/spec.md` (vì sao, mục tiêu, tiêu chí nghiệm thu AC-01…AC-12) và `docs/plan.md` (các task) là bản đồ tổng.

```bash
npm install
npm run dev        # chạy thử
npm test           # kiểm tra bộ sinh lịch, ghi tạ, dữ liệu bài tập
npm run build
```

Mỗi lần đẩy lên `main`, GitHub Actions kiểm tra rồi đăng lên GitHub Pages.

## Nguồn

- Ảnh minh hoạ: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense).
- Nội dung bài tập tổng hợp từ kiến thức huấn luyện phổ biến, kết hợp ghi chú tư vấn của Vector. Mang tính tham khảo cho người khoẻ mạnh mới tập, không thay lời khuyên y tế.
