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
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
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
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 10,
        }}
      >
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
            <div style={{ fontSize: 12, color: PALETTE.inkSoft, marginTop: 4 }}>
              {item.vi}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [{ route, param }, setNav] = useState(() => parseHashRoute());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Calculator & registration state (fixed sessions only)
  const [selectedId, setSelectedId] = useState("hsk1");
  const [mode, setMode] = useState("group"); // "group" | "oneOnOne"
  const [formType, setFormType] = useState("course"); // "trial" | "course"
  const [studentName, setStudentName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [scheduleNote, setScheduleNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState("");

  // Student login & portal state
  const [studentAccount, setStudentAccount] = useState(null);
  const [loginCode, setLoginCode] = useState("");
  const [loginName, setLoginName] = useState("");
  const [loginError, setLoginError] = useState("");

  // Materials unlock state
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
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        setSubmitStatus(
          `Đã gửi ${type === "trial" ? "đăng ký học thử" : "đăng ký khóa học"} (${activeCourse.label} · ${modeLabel} · ${activeCourse.sessions} buổi · ${formatVnd(currentFee)}).`
        );
      } else {
        setSubmitStatus(
          "Chưa cấu hình VITE_APPS_SCRIPT_URL trên Vercel. Bạn có thể bấm nút Zalo bên dưới để gửi trực tiếp."
        );
      }
    } catch {
      setSubmitStatus("Gửi tự động chưa thành công, vui lòng bấm nút Zalo để gửi đăng ký.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleStudentLogin(e) {
    e.preventDefault();
    const code = loginCode.trim().toUpperCase();
    const matched = ALL_COURSES.find((c) => c.accessCode === code);
    if (!matched) {
      setLoginError("Mã học viên không khớp. Ví dụ mã khóa: LYLIA-HSK1, LYLIA-HSK2, LYLIA-HSK3, LYLIA-HSK4 hoặc LYLIA-HSK13.");
      return;
    }
    setLoginError("");
    setStudentAccount({
      name: loginName.trim() || "Học viên Lylia",
      course: matched,
    });
    navigate("portal");
  }

  function handleUnlockMaterial(e) {
    e.preventDefault();
    const normalized = unlockInput.trim().toUpperCase();
    const matched = ALL_COURSES.find((c) => c.accessCode === normalized);
    setUnlockedCourse(matched || "INVALID");
  }

  const cardStyle = {
    background: PALETTE.white,
    border: `1px solid ${PALETTE.border}`,
    borderRadius: 22,
    padding: 24,
    boxShadow: "0 12px 32px rgba(199, 127, 159, 0.08)",
  };

  const primaryBtn = {
    padding: "12px 20px",
    borderRadius: 14,
    border: "none",
    background: PALETTE.deepPink,
    color: PALETTE.white,
    fontWeight: 600,
    cursor: "pointer",
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  };

  const secondaryBtn = {
    padding: "12px 20px",
    borderRadius: 14,
    border: `1px solid ${PALETTE.primaryPink}`,
    background: PALETTE.white,
    color: PALETTE.ink,
    fontWeight: 600,
    cursor: "pointer",
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: `linear-gradient(180deg, ${PALETTE.pinkWhite} 0%, ${PALETTE.pastelPink} 42%, ${PALETTE.pinkWhite} 100%)`,
        color: PALETTE.ink,
        fontFamily: '"Be Vietnam Pro", sans-serif',
      }}
    >
      {/* Navigation */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          background: "rgba(255, 255, 255, 0.92)",
          backdropFilter: "blur(10px)",
          borderBottom: `1px solid ${PALETTE.border}`,
        }}
      >
        <div
          style={{
            maxWidth: 1060,
            margin: "0 auto",
            padding: "12px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <button
            type="button"
            onClick={() => navigate("home")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: "transparent",
              border: "none",
              padding: 0,
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <LilyMark size={42} />
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                <span
                  style={{
                    fontFamily: '"Playfair Display", serif',
                    fontWeight: 700,
                    fontSize: 17,
                    color: PALETTE.ink,
                  }}
                >
                  {BRAND.en}
                </span>
                <span
                  style={{
                    fontFamily: '"Noto Serif SC", serif',
                    fontSize: 15,
                    color: PALETTE.deepPink,
                    fontWeight: 600,
                  }}
                >
                  {BRAND.zh}
                </span>
              </div>
              <div style={{ fontSize: 10, letterSpacing: 1.8, color: PALETTE.inkSoft }}>
                {BRAND.sub}
              </div>
            </div>
          </button>

          <nav
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            {NAV_ITEMS.map((item) => {
              const active = route === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => {
                    if (item.route === "register-course") setFormType("course");
                    navigate(item.route);
                  }}
                  style={{
                    background: active ? PALETTE.pastelPink : "transparent",
                    color: active ? PALETTE.ink : PALETTE.inkSoft,
                    border: "none",
                    borderRadius: 999,
                    padding: "8px 13px",
                    fontSize: 14,
                    fontWeight: active ? 600 : 500,
                    cursor: "pointer",
                  }}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => navigate(studentAccount ? "portal" : "login")}
              style={{
                ...secondaryBtn,
                padding: "8px 14px",
                borderRadius: 999,
                fontSize: 13,
              }}
            >
              {studentAccount ? "Khu vực học viên" : "Đăng nhập"}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menu mở rộng"
              style={{
                ...secondaryBtn,
                width: 38,
                height: 38,
                padding: 0,
                borderRadius: 12,
              }}
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </nav>
        </div>

        {mobileMenuOpen && (
          <div
            style={{
              maxWidth: 1060,
              margin: "0 auto",
              padding: "0 20px 14px",
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            {[
              ["pricing", "Bảng học phí"],
              ["trial", "Đăng ký học thử"],
              ["login", "Đăng nhập học viên"],
              ["portal", "Khu vực học tập riêng"],
            ].map(([r, label]) => (
              <button
                key={r}
                type="button"
                onClick={() => navigate(r)}
                style={{ ...secondaryBtn, padding: "7px 13px", fontSize: 13 }}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </header>

      <main style={{ maxWidth: 1020, margin: "0 auto", padding: "36px 20px 64px" }}>
        {/* 1. TRANG CHỦ */}
        {route === "home" && (
          <div style={{ display: "grid", gap: 28 }}>
            <section
              style={{
                ...cardStyle,
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
                alignItems: "center",
                gap: 24,
              }}
            >
              <div>
                <div
                  style={{
                    display: "inline-block",
                    padding: "6px 14px",
                    borderRadius: 999,
                    background: PALETTE.pastelPink,
                    color: PALETTE.ink,
                    fontSize: 13,
                    marginBottom: 14,
                  }}
                >
                  <span style={{ fontFamily: '"Noto Serif SC", serif' }}>{BRAND.sloganZh}</span>
                </div>
                <h1
                  style={{
                    margin: "0 0 12px",
                    fontFamily: '"Playfair Display", serif',
                    fontSize: "clamp(32px, 5vw, 48px)",
                    lineHeight: 1.15,
                  }}
                >
                  Chinh phục tiếng Trung cùng Lylia
                </h1>
                <p style={{ margin: "0 0 22px", color: PALETTE.inkSoft, fontSize: 16, lineHeight: 1.65 }}>
                  Từ những bước đầu tiên đến khả năng sử dụng tiếng Trung tự tin trong học tập, công việc và cuộc sống.
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                  <button type="button" onClick={() => navigate("courses")} style={primaryBtn}>
                    Khám phá khóa học
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormType("trial");
                      navigate("trial");
                    }}
                    style={secondaryBtn}
                  >
                    Đăng ký học thử
                  </button>
                </div>
              </div>
              <EditorialStudyIllustration />
            </section>

            {/* 2. Giới thiệu Lylia Chinese */}
            <section style={cardStyle}>
              <h2 style={{ margin: "0 0 10px", fontSize: 22 }}>Giới thiệu Lylia Chinese</h2>
              <p style={{ margin: "0 0 14px", color: PALETTE.inkSoft, lineHeight: 1.6 }}>
                {BRAND.sloganVi} — Trung tâm học tập cá nhân đồng hành cùng học viên từ HSK1 đến HSK4.
              </p>
              <div
                style={{
                  display: "grid",
