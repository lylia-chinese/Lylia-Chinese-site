import React, { useMemo, useState } from "react";

const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || "";
const ZALO_PHONE = import.meta.env.VITE_ZALO_PHONE || "0395194601";

const COURSES = [
  {
    id: "HSK1",
    label: "HSK 1",
    sessions: 15,
    groupFee: 1800000,
    oneOnOneFee: 2450000,
    subtitle: "Pinyin, thanh điệu & giao tiếp nền tảng",
    detail: "Làm quen bảng chữ Hán, thanh điệu chuẩn, mẫu câu cơ bản và phản xạ đời sống.",
    accessCode: "LYLIA-HSK1",
    docs: "Slide Pinyin chuẩn, bảng từ vựng HSK 1, file nghe luyện âm.",
  },
  {
    id: "HSK2",
    label: "HSK 2",
    sessions: 20,
    groupFee: 2300000,
    oneOnOneFee: 3100000,
    subtitle: "Mở rộng mẫu câu đời sống & phản xạ",
    detail: "Mở rộng vốn từ, cấu trúc câu thường dùng, luyện nghe – nói tình huống thực tế.",
    accessCode: "LYLIA-HSK2",
    docs: "Bộ đề luyện nghe đọc HSK 2, sổ tay ngữ pháp, flashcards.",
  },
  {
    id: "HSK3",
    label: "HSK 3",
    sessions: 35,
    groupFee: 3500000,
    oneOnOneFee: 4750000,
    subtitle: "Tường thuật, chủ đề học tập & công việc",
    detail: "Rèn khả năng kể chuyện, trình bày ý kiến, đọc hiểu đoạn ngắn và viết cơ bản.",
    accessCode: "LYLIA-HSK3",
    docs: "Tổng hợp từ vựng cốt lõi HSK 3, bài tập viết đoạn, đề luyện tập.",
  },
  {
    id: "HSK4",
    label: "HSK 4",
    sessions: 45,
    groupFee: 4500000,
    oneOnOneFee: 6100000,
    subtitle: "Lập luận, đọc hiểu sâu & bứt tốc điểm thi",
    detail: "Phân tích ngữ cảnh nâng cao, từ vựng đồng nghĩa, luyện tốc độ làm bài.",
    accessCode: "LYLIA-HSK4",
    docs: "Tài liệu ôn tập HSK 4, ngân hàng câu hỏi luyện tập, ghi chú từ vựng.",
  },
];

const COMBO_HSK1_3 = {
  id: "COMBO_HSK1_3",
  label: "Gói HSK 1–3",
  sessions: 70,
  breakdown: "HSK1 15 buổi, HSK2 20 buổi, HSK3 35 buổi",
  groupFee: 5900000,
  oneOnOneFee: 8000000,
  groupSavings: 1700000,
  subtitle: "Combo trọn bộ 3 cấp độ nền tảng",
  detail: "Phân bổ: HSK1 15 buổi, HSK2 20 buổi, HSK3 35 buổi (tổng 70 buổi).",
  accessCode: "LYLIA-HSK13",
  docs: "Trọn bộ học liệu HSK 1, HSK 2 và HSK 3 theo lộ trình 70 buổi.",
};

const ALL_OPTIONS = [...COURSES, COMBO_HSK1_3];

const THEME = {
  bgSoft: "#FDF6F8",
  bgCard: "#FFFFFF",
  pinkPill: "#E2A9C2",
  pinkDeep: "#C97A9E",
  pinkText: "#D488AC",
  ink: "#3E3339",
  inkMuted: "#6F6168",
  border: "#F0DCE5",
};

function formatVnd(amount) {
  return `${Number(amount).toLocaleString("vi-VN")} VNĐ`;
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  const [selectedOptionId, setSelectedOptionId] = useState("HSK1");
  const [mode, setMode] = useState("group"); // "group" | "oneOnOne"
  const [studentName, setStudentName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [unlockCode, setUnlockCode] = useState("");
  const [unlockedItem, setUnlockedItem] = useState(null);

  const selectedOption = useMemo(
    () => ALL_OPTIONS.find((item) => item.id === selectedOptionId) || COURSES[0],
    [selectedOptionId]
  );

  const modeLabel = mode === "oneOnOne" ? "1:1" : "Nhóm 3–5 học viên";
  const currentFee =
    mode === "oneOnOne" ? selectedOption.oneOnOneFee : selectedOption.groupFee;

  const cleanPhone = useMemo(() => String(ZALO_PHONE).replace(/\D/g, ""), []);

  const zaloUrl = useMemo(() => {
    const text = encodeURIComponent(
      `Xin chào LYLIA CHINESE (莉莉中文), tôi là ${studentName || "học viên"} (${phone || "SĐT"}). Quan tâm ${selectedOption.label} (${modeLabel}, ${selectedOption.sessions} buổi), học phí ${formatVnd(currentFee)}.`
    );
    return `https://zalo.me/${cleanPhone}?text=${text}`;
  }, [cleanPhone, studentName, phone, selectedOption, modeLabel, currentFee]);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatusMsg("");
    setSubmitting(true);

    const payload = {
      name: studentName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      note: note.trim(),
      courseId: selectedOption.id,
      level: selectedOption.label,
      mode: modeLabel,
      sessions: selectedOption.sessions,
      totalFee: currentFee,
      comboBreakdown:
        selectedOption.id === "COMBO_HSK1_3" ? COMBO_HSK1_3.breakdown : "",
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
        setStatusMsg(
          `Đã gửi đăng ký ${selectedOption.label} (${modeLabel}, ${selectedOption.sessions} buổi – ${formatVnd(currentFee)}). Bạn cũng có thể bấm Zalo bên dưới để trao đổi nhanh.`
        );
      } else {
        setStatusMsg(
          "Chưa cấu hình VITE_APPS_SCRIPT_URL. Hãy bấm nút Zalo để gửi thông tin trực tiếp."
        );
      }
    } catch {
      setStatusMsg(
        "Gửi tự động gặp sự cố, vui lòng bấm nút Zalo bên dưới để gửi đăng ký."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleUnlock(e) {
    e.preventDefault();
    const normalized = unlockCode.trim().toUpperCase();
    const matched = ALL_OPTIONS.find((item) => item.accessCode === normalized);
    setUnlockedItem(matched || "INVALID");
  }

  function pickOption(id) {
    setSelectedOptionId(id);
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: `linear-gradient(180deg, #FFF9FB 0%, ${THEME.bgSoft} 55%, #FAF1F5 100%)`,
        color: THEME.ink,
        fontFamily: '"Be Vietnam Pro", "Noto Sans SC", sans-serif',
      }}
    >
      {/* Top Bar */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          background: "rgba(255, 255, 255, 0.92)",
          backdropFilter: "blur(10px)",
          borderBottom: `1px solid ${THEME.border}`,
        }}
      >
        <div
          style={{
            maxWidth: 980,
            margin: "0 auto",
            padding: "12px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <a
            href="#"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              textDecoration: "none",
              color: THEME.ink,
            }}
          >
            <span
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: "#FCEEF4",
                border: `1px solid ${THEME.border}`,
                display: "grid",
                placeItems: "center",
                color: THEME.pinkDeep,
                fontSize: 18,
              }}
            >
              ✿
            </span>
            <span>
              <strong style={{ fontSize: 16, letterSpacing: 0.4 }}>LYLIA</strong>{" "}
              <span
                style={{
                  fontFamily: '"Noto Serif SC", serif',
                  color: THEME.pinkDeep,
                  fontWeight: 600,
                }}
              >
                莉莉中文
              </span>
              <div
                style={{
                  fontSize: 10,
                  letterSpacing: 1.6,
                  color: THEME.inkMuted,
                }}
              >
                CHINESE ACADEMY
              </div>
            </span>
          </a>

          <nav style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <a
              href="#khoa-hoc"
              style={{ textDecoration: "none", color: THEME.inkMuted, fontSize: 14 }}
            >
              Khóa học
            </a>
            <a
              href="#bang-hoc-phi"
              style={{ textDecoration: "none", color: THEME.inkMuted, fontSize: 14 }}
            >
              Học phí
            </a>
            <a
              href="#dang-ky"
              style={{ textDecoration: "none", color: THEME.inkMuted, fontSize: 14 }}
            >
              Đăng ký
            </a>
            <a
              href="#tai-lieu"
              style={{ textDecoration: "none", color: THEME.inkMuted, fontSize: 14 }}
            >
              Học viên
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Mở menu"
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
