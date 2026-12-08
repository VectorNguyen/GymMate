export interface Article {
  id: string;
  title: string;
  lead: string;
  points: string[];
}

/** Kiến thức nền cho người mới. Có phần lấy từ ghi chú tư vấn của Vector. */
export const ARTICLES: Article[] = [
  {
    id: "bat-dau", title: "Tuần đầu nên tập thế nào?",
    lead: "Mục tiêu tháng đầu là học đúng động tác và tạo thói quen, chưa phải nâng nặng.",
    points: [
      "Chọn tạ vừa sức, tập nhiều rep (10–15) cho quen tạ, tránh chấn thương.",
      "Ưu tiên máy: quỹ đạo cố định, an toàn, dễ cảm nhận cơ hơn tạ tự do.",
      "Mỗi buổi 45–75 phút là đủ. Đến đều quan trọng hơn tập thật lâu.",
      "Đau mỏi cơ 1–2 ngày sau buổi đầu là bình thường. Đau nhói ở khớp thì dừng bài đó.",
      "Không chắc tư thế: quay video mình tập để tự xem, hoặc nhờ huấn luyện viên xem giúp một lần.",
    ],
  },
  {
    id: "khoi-dong", title: "Khởi động 5–10 phút",
    lead: "Làm ấm cơ và khớp, giảm nguy cơ chấn thương.",
    points: [
      "3–5 phút cardio nhẹ (đi bộ nhanh, đạp xe) cho người ấm lên.",
      "Xoay khớp vai, hông, gối, cổ tay mỗi chiều 10 lần.",
      "Bài đầu tiên: làm 1–2 set nhẹ (khoảng nửa mức tạ) trước khi vào set chính.",
      "Giãn cơ giữ lâu (30 giây trở lên) để cuối buổi, không để trước buổi tập nặng.",
    ],
  },
  {
    id: "set-rep", title: "Set, rep, nghỉ là gì?",
    lead: "Rep là một lần làm động tác. Set là một loạt rep liên tục. Nghỉ là thời gian giữa các set.",
    points: [
      "Ví dụ “3 × 10–12”: làm 3 set, mỗi set 10 đến 12 rep.",
      "Chọn mức tạ sao cho 1–2 rep cuối thấy nặng thật, nhưng vẫn giữ đúng tư thế.",
      "Tăng cơ: thường 8–12 rep, nghỉ 1,5–2 phút với bài nặng nhiều khớp.",
      "Săn chắc / giảm mỡ: 12–15 rep, nghỉ 60 giây, thêm cardio cuối buổi.",
      "Tempo: hạ tạ chậm khoảng 2–3 giây, đẩy/kéo lên dứt khoát.",
    ],
  },
  {
    id: "tang-tien", title: "Tăng tạ dần (progressive overload)",
    lead: "Cơ chỉ lớn lên khi bài tập khó dần theo thời gian.",
    points: [
      "Khi làm được mức rep cao nhất ở mọi set (ví dụ 12/12/12), buổi sau tăng tạ một nấc nhỏ.",
      "Chưa tăng được tạ thì tăng thêm 1–2 rep, hoặc hạ tạ chậm hơn.",
      "Ghi lại kg × rep mỗi buổi (dùng tab “Tập hôm nay”) để biết lần sau phải vượt con số nào.",
      "Không cần tuần nào cũng tăng. Tăng chậm mà đều mới bền.",
    ],
  },
  {
    id: "cardio", title: "Cardio: LISS hay HIIT?",
    lead: "Cardio tốt nhất làm ngay sau buổi tạ, khi nhịp tim còn đang cao.",
    points: [
      "LISS (cường độ thấp, đều đều, lâu): đi bộ dốc trên máy chạy (dốc cao, tốc độ khoảng 4–5 km/h), StairMaster. Nhẹ nhàng, giảm mỡ tốt nhưng tốn thời gian (20–40 phút).",
      "HIIT (cường độ cao, ngắt quãng): xen 30 giây hết sức với 60 giây nhẹ, trong 10–15 phút. Hợp những ngày ít thời gian. Tập gì cũng được, miễn cường độ cao.",
      "Mới tập: bắt đầu với LISS 2–3 buổi/tuần, sau đó mới thêm HIIT.",
    ],
  },
  {
    id: "an-uong", title: "Ăn uống cơ bản",
    lead: "Muốn giảm mỡ thì ăn uống chiếm khoảng 70% kết quả. Tập mà ăn không đúng sẽ rất chậm.",
    points: [
      "Giảm mỡ: ăn ít hơn mức tiêu hao một chút. Tăng cơ: ăn đủ hoặc dư một chút.",
      "Đạm (protein) mỗi bữa: thịt, cá, trứng, đậu phụ, sữa. Người tập thường cần khoảng 1,6–2 g đạm cho mỗi kg cân nặng mỗi ngày.",
      "Uống đủ nước, ngủ 7–9 tiếng. Cơ phục hồi và lớn lên lúc nghỉ, không phải lúc tập.",
      "Có bệnh nền, đang mang thai hoặc có chế độ ăn đặc biệt: hỏi bác sĩ hoặc chuyên gia dinh dưỡng trước.",
    ],
  },
  {
    id: "cho-nu", title: "Gợi ý thêm cho bạn nữ",
    lead: "Từ kinh nghiệm tư vấn của Vector.",
    points: [
      "Muốn eo nhìn thon: tập lưng xô cho rộng ra và tập mông cho đầy lên. Lưng và mông lớn hơn thì eo nhìn nhỏ lại.",
      "Không nên tập bụng quá nhiều. Tập là để cơ phát triển to ra, không ai tập mà bụng nhỏ lại. Nhưng vẫn nên tập 1 bài bụng trên + 1 bài bụng dưới để có core khoẻ, hỗ trợ các bài khác.",
      "Tay: ưu tiên tay sau (duỗi tay sau qua đầu) để tay săn lại, giơ lên đỡ “lòng thòng”.",
      "Mông: hip thrust là “vua”, kết hợp RDL, đạp đùi chân cao, máy banh chân, ưỡn hông tập mông.",
      "Squat tạ đòn và Bulgarian split squat rất tốt nhưng khó. Mới tập thì dùng squat sumo tạ đơn, đạp đùi thay thế.",
    ],
  },
  {
    id: "an-toan", title: "An toàn khi tập",
    lead: "Chấn thương làm bạn nghỉ cả tháng. Cẩn thận vài phút thì đáng.",
    points: [
      "Luôn dùng chốt khoá đĩa tạ, thanh chặn an toàn khi đẩy ngực hoặc squat bằng tạ đòn.",
      "Tạ nặng, chưa chắc tư thế: nhờ người đỡ (spot).",
      "Giữ lưng thẳng tự nhiên khi gập người, bê tạ. Cong lưng khi có tạ là lỗi nguy hiểm nhất.",
      "Thở ra khi dùng lực, hít vào khi hạ tạ. Không nín thở lâu.",
      "Đang ốm, mất ngủ nặng hoặc đau khớp: nghỉ hoặc tập nhẹ.",
    ],
  },
];

export const GLOSSARY: [string, string][] = [
  ["Rep", "Một lần làm động tác."],
  ["Set", "Một loạt rep liên tục, rồi nghỉ."],
  ["Compound", "Bài nhiều khớp, nhiều cơ cùng làm (squat, đẩy ngực, kéo xô). Nên tập đầu buổi."],
  ["Cô lập (isolation)", "Bài tập trung một cơ (cuốn tay, đá đùi)."],
  ["Form", "Tư thế, kỹ thuật làm động tác."],
  ["Xô (lats)", "Cơ hai bên lưng, tạo dáng chữ V."],
  ["V3 / V2", "Cách gọi vui số đo ba vòng: vòng 2 là eo, vòng 3 là mông."],
  ["Trap", "Cơ cầu vai, từ cổ xuống vai."],
  ["Core", "Nhóm cơ bụng, lưng dưới giữ thân chắc."],
  ["PR", "Kỷ lục cá nhân (personal record): mức tạ hoặc số rep cao nhất từng làm."],
  ["Spot", "Người đứng đỡ tạ cho bạn khi tập nặng."],
  ["Failure", "Tập đến khi không làm thêm được rep nào đúng tư thế. Người mới không cần tập đến failure."],
  ["Split", "Cách chia lịch: toàn thân, trên–dưới, đẩy–kéo–chân…"],
  ["Cardio", "Bài tim mạch: chạy, đạp xe, leo cầu thang, nhảy dây."],
  ["LISS / HIIT", "Cardio nhẹ đều lâu / cardio cường độ cao ngắt quãng."],
];
