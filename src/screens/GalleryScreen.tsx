import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

/** Phase 2: danh sách mọi màn + trạng thái để duyệt giao diện. Bỏ ở Phase 5. */
const ITEMS: [string, string, string][] = [
  ["Lịch", "Lịch tuần (mặc định)", "/"],
  ["Lịch", "Mở link chia sẻ (toast)", "/?s=shared"],
  ["Lịch", "Link lỗi (toast)", "/?s=link-error"],
  ["Lịch", "Hỏi thay lịch", "/?s=confirm"],
  ["Lịch", "Tự chỉnh lịch (bấm “Tự chỉnh lịch này” ở trang Lịch trước)", "/"],
  ["Ngày", "Chi tiết ngày", "/ngay/0"],
  ["Ngày", "Sheet đổi bài", "/ngay/0?s=swap"],
  ["Bài tập", "Chi tiết bài (Lat Pulldown)", "/bai/lat-pulldown"],
  ["Bài tập", "Thư viện", "/bai-tap?g=chest"],
  ["Bài tập", "Thư viện — đang tải", "/bai-tap?s=loading"],
  ["Bài tập", "Thư viện — không có kết quả", "/bai-tap?q=squat%20may&e=body"],
  ["Tập hôm nay", "Ghi tạ + đồng hồ nghỉ (tích 1 set để thấy)", "/tap/0"],
  ["Tập hôm nay", "Mất mạng", "/tap/0?s=offline"],
  ["Tập hôm nay", "Lỗi lưu set", "/tap/0?s=save-error"],
  ["Tập hôm nay", "Chưa đăng nhập → sheet đăng nhập", "/tap/0?s=login"],
  ["Đăng nhập", "Đặt biệt danh", "/biet-danh"],
  ["Đăng nhập", "Biệt danh trùng", "/biet-danh?s=taken"],
  ["Xếp hạng", "Top 5 + hạng của bạn", "/xep-hang"],
  ["Xếp hạng", "Chưa có dữ liệu", "/xep-hang?s=empty"],
  ["Xếp hạng", "Đang tải", "/xep-hang?s=loading"],
  ["Xếp hạng", "Lỗi mạng", "/xep-hang?s=error"],
  ["Nhật ký", "Hồ sơ + lịch sử", "/nhat-ky"],
  ["Nhật ký", "Sửa set", "/nhat-ky?s=edit"],
  ["Nhật ký", "Xoá tài khoản (2 bước)", "/nhat-ky?s=delete"],
  ["Nhật ký", "Chưa có buổi tập", "/nhat-ky?s=empty"],
];

export default function GalleryScreen() {
  return (
    <main className="page">
      <header className="stack" style={{ gap: 6 }}>
        <h1>Duyệt giao diện</h1>
        <p className="muted small">Phase 2 · {ITEMS.length} màn và trạng thái, dữ liệu mẫu, chưa lưu gì.</p>
      </header>
      <ol className="stack" style={{ listStyle: "none", margin: 0, padding: 0, gap: 8 }}>
        {ITEMS.map(([g, name, to], k) => (
          <li key={to}>
            <Link to={to} className="card row spread" style={{ textDecoration: "none", padding: "12px 14px" }}>
              <span><span className="muted tiny">{k + 1}. {g}</span><br /><b>{name}</b></span>
              <ChevronRight size={18} className="muted" />
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
