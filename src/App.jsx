import React, { useEffect, useMemo, useState } from "react";

const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || "";
const ZALO_PHONE = import.meta.env.VITE_ZALO_PHONE || "0395194601";

const PUBLIC_DRIVE_ID = "1drTxPwAK7W7prJA7upX5Q4VEP2eC-iyc";
const PRIVATE_DRIVE_ID = "1Fh3ESfeYyTgVRaEki51w13db4R2Q22Q5";

const P = {
  pastel: "#F5DCE8",
  pink: "#EABBD2",
  deep: "#C77F9F",
  white: "#FFFFFF",
  bg: "#FFF8FB",
  blue: "#DCECF5",
  ink: "#665563",
  soft: "#857382",
  border: "#F0DCE5",
};

const COURSES = [
  { id: "hsk1", label: "HSK 1", sessions: 15, groupFee: 1800000, oneFee: 2450000, code: "LYLIA-HSK1", sum: "Pinyin, thanh điệu & mẫu câu nền tảng", docs: "Slide Pinyin, từ vựng HSK 1, file nghe" },
  { id: "hsk2", label: "HSK 2", sessions: 20, groupFee: 2300000, oneFee: 3100000, code: "LYLIA-HSK2", sum: "Mở rộng mẫu câu đời sống & phản xạ", docs: "Sổ tay ngữ pháp, nghe đọc, flashcard" },
  { id: "hsk3", label: "HSK 3", sessions: 35, groupFee: 3500000, oneFee: 4750000, code: "LYLIA-HSK3", sum: "Tường thuật, học tập & viết đoạn cơ bản", docs: "Từ vựng HSK 3, phiếu viết, đề kiểm tra" },
  { id: "hsk4", label: "HSK 4", sessions: 45, groupFee: 4500000, oneFee: 6100000, code: "LYLIA-HSK4", sum: "Lập luận, đọc hiểu sâu & bứt tốc", docs: "Ghi chú từ vựng, đọc hiểu, đề luyện tập" },
];

const COMBO = {
  id: "combo-hsk1-3",
  label: "Gói HSK 1–3",
  sessions: 70,
  breakdown: "HSK1 15 buổi, HSK2 20 buổi, HSK3 35 buổi",
  groupFee: 5900000,
  oneFee: 8000000,
  saveGroup: 1700000,
  code: "LYLIA-HSK13",
  docs: "Trọn bộ học liệu HSK 1, HSK 2, HSK 3 (70 buổi)",
};

const STUDENT_CODES = [
  { code: "LYLIA-HSK1-N01", student: "", courseId: "hsk1", mode: "group", status: "active" },
  { code: "LYLIA-HSK1-N02", student: "", courseId: "hsk1", mode: "group", status: "active" },
  { code: "LYLIA-HSK1-S01", student: "", courseId: "hsk1", mode: "one", status: "active" },
  { code: "LYLIA-HSK2-N01", student: "", courseId: "hsk2", mode: "group", status: "active" },
  { code: "LYLIA-HSK2-S01", student: "", courseId: "hsk2", mode: "one", status: "active" },
  { code: "LYLIA-HSK3-N01", student: "", courseId: "hsk3", mode: "group", status: "active" },
  { code: "LYLIA-HSK3-S01", student: "", courseId: "hsk3", mode: "one", status: "active" },
  { code: "LYLIA-HSK4-N01", student: "", courseId: "hsk4", mode: "group", status: "active" },
  { code: "LYLIA-HSK4-S01", student: "", courseId: "hsk4", mode: "one", status: "active" },
  { code: "LYLIA-HSK13-N01", student: "", courseId: "combo-hsk1-3", mode: "group", status: "active" },
  { code: "LYLIA-HSK13-S01", student: "", courseId: "combo-hsk1-3", mode: "one", status: "active" },
];

const DEMO_MATERIALS = [
  {
    id: "m1",
    level: "HSK 1",
    tag: "Slide mẫu",
    title: "Bảng Pinyin & 4 thanh điệu cơ bản",
    desc: "Bản xem thử miễn phí giúp người mới nắm cách ghép âm nhanh.",
    content: [
      "Thanh 1 (ˉ): cao, bằng, giữ đều giọng — vd: mā (妈 - mẹ).",
      "Thanh 2 (ˊ): lên giọng như hỏi — vd: má (麻 - cây gai/tê).",
      "Thanh 3 (ˇ): hạ thấp rồi hơi nâng — vd: mǎ (马 - ngựa).",
      "Thanh 4 (ˋ): rơi mạnh, dứt khoát — vd: mà (骂 - mắng).",
      "Mẹo luyện: đọc liền 4 âm mā - má - mǎ - mà trên 1 hơi để giữ đúng biên độ.",
    ],
  },
  {
    id: "m2",
    level: "HSK 2",
    tag: "Ngữ pháp",
    title: "10 cấu trúc giao tiếp đời sống hay dùng",
    desc: "Tóm tắt ngắn gọn kèm ví dụ phiên âm và nghĩa tiếng Việt.",
    content: [
      "因为……所以…… (yīnwèi... suǒyǐ...): Vì... nên... — 因为下雨了，所以我晚到了。",
      "已经 + V/Adj + 了 (yǐjīng... le): Đã... rồi — 我已经做完作业了。",
      "会 + V (huì + V): Biết làm (qua học tập) — 她会说一点儿汉语。",
      "比 + Adj (bǐ + Adj): So với... — 今天比昨天冷。",
    ],
  },
  {
    id: "m3",
    level: "HSK 3",
    tag: "Phiếu viết",
    title: "Mẫu tập viết chữ Hán theo bộ thủ",
    desc: "File demo hướng dẫn thứ tự nét cho nhóm từ vựng trọng tâm.",
    content: [
      "学 (xué - học): bộ Tử (子) ở dưới, nét ngang móc cuối cùng; tổng 8 nét.",
      "习 (xí - ôn tập): chú ý góc gấp gọn, không kéo dài quá khung vuông.",
      "语 (yǔ - ngôn ngữ): bộ Ngôn (讠) bên trái gọn, vế phải cân đối.",
      "Quy tắc chung: trên trước dưới sau, trái trước phải sau, vào trước đóng sau.",
    ],
  },
  {
    id: "m4",
    level: "HSK 4",
    tag: "Đề luyện tập",
    title: "Trích đoạn đọc hiểu HSK 4 có giải thích",
    desc: "Giúp học viên làm quen nhịp độ đề và cách phân tích từ khóa.",
    content: [
      "原文: 很多人以为坚持运动需要很多时间，其实每天散步二十分钟也很有效。",
      "Câu hỏi: Tác giả muốn nhấn mạnh điều gì?",
      "Đáp án gợi ý: Duy trì thói quen nhẹ nhàng mỗi ngày quan trọng hơn tập quá sức một lần.",
    ],
  },
];

const DEMO_PORTAL_ITEMS = [
  {
    id: "p1",
    week: "Tuần 1",
    type: "Video bài giảng",
    title: "Buổi 1: Phát âm chuẩn & quy tắc biến điệu",
    status: "Đã mở",
    summary: "Ôn 21 phụ âm đầu, 36 vận mẫu và quy tắc biến điệu của 不 (bù) & 一 (yī).",
    exercise: "Đọc to: 不好 (bù hǎo), 不要 (bú yào), 一个 (yí gè), 一天 (yì tiān).",
    answer: "Đáp án/Ghi chú: 不 trước thanh 4 đổi thành bú; 一 trước thanh 4 đổi thành yì.",
  },
  {
    id: "p2",
    week: "Tuần 2",
    type: "Bài tập & Chữa bài",
    title: "Phiếu luyện nghe đọc HSK 1–2 (có đáp án)",
    status: "Đã mở",
    summary: "Luyện nghe bắt từ khóa thời gian – địa điểm và phân biệt câu hỏi có 吗 / 呢.",
    exercise: "Điền từ: 你明天去图书馆____？(A. 吗  B. 呢  C. 吧)",
    answer: "Đáp án: A. 吗 (câu hỏi chính xác có/không).",
  },
  {
    id: "p3",
    week: "Tuần 3",
    type: "Đề kiểm tra",
    title: "Mini Test đánh giá giữa giai đoạn",
    status: "Cập nhật theo lớp",
    summary: "15 câu trắc nghiệm từ vựng – ngữ pháp + 1 đoạn tự giới thiệu ngắn 80–120 chữ.",
    exercise: "Gợi ý viết: nêu tên, mục tiêu học HSK và thói quen ôn tập hằng ngày.",
    answer: "Tiêu chí chấm: đúng cấu trúc thời gian, đủ liên từ, ít lỗi chính tả Pinyin.",
  },
];

const ALL = [...COURSES, COMBO];
const NAV = [
  ["home", "Trang chủ"],
  ["courses", "Khóa học"],
  ["method", "Lộ trình học"],
  ["materials", "Tài liệu"],
  ["tutor", "Giới thiệu"],
  ["register-course", "Đăng ký học"],
];

const vnd = (n) => `${Number(n).toLocaleString("vi-VN")} VNĐ`;
const readHash = () => {
  const [route = "home", param = ""] = window.location.hash.replace(/^#\/?/, "").split("/");
  return { route: route || "home", param };
};

export default function App() {
  const [{ route, param }, setNav] = useState(readHash);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedId, setSelectedId] = useState("hsk1");
  const [mode, setMode] = useState("group");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [trialSlot, setTrialSlot] = useState("19:30–20:30 (T2/T4/T6)");
  const [trialFormat, setTrialFormat] = useState("Online (Google Meet / Zoom)");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [auth, setAuth] = useState(null);
  const
