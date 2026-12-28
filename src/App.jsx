import React, { useEffect, useMemo, useState } from "react";

const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || "";
const ZALO_PHONE = import.meta.env.VITE_ZALO_PHONE || "0395194601";

const BRAND = {
  en: "LYLIA CHINESE",
  zh: "莉莉中文",
  sub: "CHINESE ACADEMY",
  sloganZh: "学好中文，遇见更好的自己。",
  sloganVi: "Học tốt tiếng Trung, gặp gỡ phiên bản tốt hơn của chính mình.",
};

const PALETTE = {
  pastelPink: "#F5DCE8",
  primaryPink: "#EABBD2",
  deepPink: "#C77F9F",
  white: "#FFFFFF",
  pinkWhite: "#FFF8FB",
  pastelBlue: "#DCECF5",
  ink: "#665563",
  inkSoft: "#857382",
  border: "#F0DCE5",
};

const COURSES = [
  {
    id: "hsk1",
    code: "HSK1",
    label: "HSK 1",
    sessions: 15,
    groupFee: 1800000,
    oneOnOneFee: 2450000,
    summary: "Pinyin, thanh điệu & mẫu câu nền tảng",
    syllabus: [
      "Làm quen thanh mẫu, vận mẫu, thanh điệu & biến điệu cơ bản",
      "Chào hỏi, giới thiệu bản thân, số đếm, thời gian & mua sắm đơn giản",
      "Luyện nghe – nói phản xạ ngắn & nhận diện chữ Hán cốt lõi",
    ],
    accessCode: "LYLIA-HSK1",
    materials: ["Slide Pinyin & thanh điệu", "Bảng từ vựng HSK 1", "File nghe luyện âm"],
  },
  {
    id: "hsk2",
    code: "HSK2",
    label: "HSK 2",
    sessions: 20,
    groupFee: 2300000,
    oneOnOneFee: 3100000,
    summary: "Mở rộng mẫu câu đời sống & giao tiếp hằng ngày",
    syllabus: [
      "Mở rộng cấu trúc câu hỏi, bổ ngữ & trạng từ chỉ mức độ",
      "Giao tiếp về gia đình, lịch trình, phương tiện di chuyển & sở thích",
      "Luyện đọc hiểu đoạn ngắn & hội thoại theo chủ đề",
    ],
    accessCode: "LYLIA-HSK2",
    materials: ["Sổ tay ngữ pháp HSK 2", "Bộ nghe đọc theo chủ đề", "Flashcard ôn tập"],
  },
  {
    id: "hsk3",
    code: "HSK3",
    label: "HSK 3",
    sessions: 35,
    groupFee: 3500000,
    oneOnOneFee: 4750000,
    summary: "Tường thuật, học tập, công việc & viết đoạn cơ bản",
    syllabus: [
      "Trình bày ý kiến, kể lại trải nghiệm & so sánh trong ngữ cảnh thực tế",
      "Đọc hiểu bài ngắn & viết đoạn văn mạch lạc",
      "Kiểm tra định kỳ từng chặng để củng cố từ vựng",
    ],
    accessCode: "LYLIA-HSK3",
    materials: ["Tổng hợp từ vựng HSK 3", "Phiếu luyện viết đoạn", "Đề kiểm tra giai đoạn"],
  },
  {
    id: "hsk4",
    code: "HSK4",
    label: "HSK 4",
    sessions: 45,
    groupFee: 4500000,
    oneOnOneFee: 6100000,
    summary: "Lập luận, đọc hiểu sâu & xử lý tình huống phức tạp",
    syllabus: [
      "Phân tích sắc thái từ đồng nghĩa, thành ngữ & cấu trúc nâng cao",
      "Đọc hiểu bài dài, thảo luận quan điểm & tổng hợp ý chính",
      "Luyện tốc độ làm bài & rà soát lỗi thường gặp",
    ],
    accessCode: "LYLIA-HSK4",
    materials: ["Ghi chú từ vựng & sắc thái HSK 4", "Ngân hàng bài đọc hiểu", "Bộ đề luyện tập"],
  },
];

const COMBO_HSK1_3 = {
  id: "combo-hsk1-3",
  code: "HSK1_3",
  label: "Gói HSK 1–3",
  sessions: 70,
  breakdown: "HSK1 15 buổi, HSK2 20 buổi, HSK3 35 buổi",
  groupFee: 5900000,
  oneOnOneFee: 8000000,
  groupSavings: 1700000,
  accessCode: "LYLIA-HSK13",
  materials: ["Trọn bộ học liệu HSK 1, HSK 2 và HSK 3 theo lộ trình 70 buổi"],
};

const ALL_COURSES = [...COURSES, COMBO_HSK1_3];

const NAV_ITEMS = [
  { route: "home", label: "Trang chủ" },
  { route: "courses", label: "Khóa học" },
  { route: "method", label: "Lộ trình học" },
  { route: "materials", label: "Tài liệu" },
  { route: "tutor", label: "Giới thiệu" },
  { route: "register-course", label: "Đăng ký học" },
];

function formatVnd(amount) {
  return `${Number(amount).toLocaleString("vi-VN")} VNĐ`;
}

function parseHashRoute() {
  const raw = window.location.hash.replace(/^#\/?/, "");
  if (!raw) return { route: "home", param: "" };
  const [route, param = ""] = raw.split("/");
  return { route: route || "home", param };
}

function LilyMark({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect width="48" height="48" rx="14" fill={PALETTE.pastelPink} />
      <path
        d="M24 10C27.5 16.5 29 21.5 24 31C19 21.5 20.5 16.5 24 10Z"
        fill={PALETTE.white}
        stroke={PALETTE.deepPink}
        strokeWidth="1.6"
      />
      <path
        d="M24 31C17 29.5 13 24.5 13 18.5C18.5 19.5 22 23.5 24 31Z"
        fill={PALETTE.pinkWhite}
        stroke={PALETTE.deepPink}
        strokeWidth="1.6"
      />
      <path
        d="M24 31C31 29.5 35 24.5 35 18.5C29.5 19.5 26 23.5 24 31Z"
        fill={PALETTE.pinkWhite}
        stroke={PALETTE.deepPink}
        strokeWidth="1.6"
      />
      <path d="M16 36H32" stroke={PALETTE.deepPink} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function EditorialStudyIllustration() {
  return (
    <div
      style={{
        background: `linear-gradient(145deg, ${PALETTE.white} 0%, ${PALETTE.pinkWhite} 65%, ${PALETTE.pastelBlue} 100%)`,
        borderRadius: 24,
        border: `1px solid ${PALETTE.border}`,
        padding: 24,
        display: "grid",
        gap: 14,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span
          style={{
            fontFamily: '"Noto Serif SC", serif',
            fontSize: 22,
            color: PALETTE.deepPink,
            fontWeight: 600,
          }}
        >
          书山有路 · 温故知新
        </span>
        <span
          style={{
            fontSize: 12,
            padding: "5px 12px",
            borderRadius: 999,
            background: PALETTE.white,
            color: PALETTE.ink,
            border: `1px solid ${PALETTE.border}`,
          }}
        >
          HSK 1 – HSK 4
        </span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
        {[
          { zh: "听", vi: "Nghe chuẩn" },
          { zh: "说", vi: "Nói tự nhiên" },
          { zh: "读", vi: "Đọc hiểu" },
        ].map((item) => (
          <div
            key={item.zh}
            style={{
              background: "rgba(255,255,255,0.88)",
              borderRadius: 16,
              padding: "14px 10px",
              textAlign: "center",
              border: `1px solid ${PALETTE.border}`,
            }}
          >
            <div
              style={{
                fontFamily: '"Noto Sans SC", sans-serif',
                fontSize: 24,
                color: PALETTE.deepPink,
                fontWeight: 600,
              }}
            >
              {item.zh}
            </div>
            <div style={{ fontSize: 12, color: PALETTE.inkSoft, marginTop: 4 }}>{item.vi}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [{ route, param }, setNav] = useState(() => parseHashRoute());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedId, setSelectedId] = useState("hsk1");
  const [mode, setMode] = useState("group");
  const [formType, setFormType] = useState("course");
  const [studentName, setStudentName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [scheduleNote, setScheduleNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState("");

  const [studentAccount, setStudentAccount] = useState(null);
  const [loginCode, setLoginCode] = useState("");
  const [loginName, setLoginName] = useState("");
  const [loginError, setLoginError] = useState("");

  const [unlockInput, setUnlockInput] = useState("");
  const [unlockedCourse, setUnlockedCourse] = useState(null);

  useEffect(() => {
    const onHashChange = () => {
      setNav(parseHashRoute());
      setMobileMenuOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function navigate(nextRoute, nextParam = "") {
    const target = nextParam ? `#/${nextRoute}/${nextParam}` : `#/${nextRoute}`;
    window.location.hash = target;
    setNav({ route: nextRoute, param: nextParam });
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const activeCourse = useMemo(
    () => ALL_COURSES.find((c) => c.id === selectedId) || COURSES[0],
    [selectedId]
  );

  const detailCourse = useMemo(
    () => COURSES.find((c) => c.id === param) || COURSES[0],
    [param]
  );

  const modeLabel = mode === "oneOnOne" ? "1:1" : "Nhóm 3–5 học viên";
  const currentFee = mode === "oneOnOne" ? activeCourse.oneOnOneFee : activeCourse.groupFee;

  const cleanPhone = useMemo(() => String(ZALO_PHONE).replace(/\D/g, ""), []);
  const zaloUrl = useMemo(() => {
    const prefix = formType === "trial" ? "đăng ký học thử" : "đăng ký khóa học";
    const text = encodeURIComponent(
      `Xin chào LYLIA CHINESE (莉莉中文), tôi muốn ${prefix}. Họ tên: ${studentName || "học viên"}, SĐT: ${phone || "chưa nhập"}, khóa: ${activeCourse.label} (${modeLabel}, ${activeCourse.sessions} buổi cố định, ${formatVnd(currentFee)}).`
    );
    return `https://zalo.me/${cleanPhone}?text=${text}`;
  }, [cleanPhone, formType, studentName, phone, activeCourse, modeLabel, currentFee]);

  async function submitRegistration(e, type) {
    e.preventDefault();
    setSubmitStatus("");
    setSubmitting(true);

    const payload = {
      type,
      name: studentName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      note: scheduleNote.trim(),
      courseId: activeCourse.id,
      level: activeCourse.label,
      mode: modeLabel,
      sessions: activeCourse.sessions,
      totalFee: currentFee,
      comboBreakdown: activeCourse.id === "combo-hsk1-3" ? COMBO_HSK1_3.breakdown : "",
      zaloPhone: ZALO_PHONE,
      createdAt: new Date().toISOString(),
    };

    try {
      if (APPS_SCRIPT_URL) {
        await fetch(APPS_SCRIPT_URL, {
          method:
