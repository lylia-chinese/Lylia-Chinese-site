import React, { useMemo, useState } from "react";

const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || "";
const ZALO_PHONE = import.meta.env.VITE_ZALO_PHONE || "0395194601";

const LEVELS = [
  {
    id: "HSK1",
    label: "HSK 1",
    subtitle: "Pinyin, thanh điệu & giao tiếp nền tảng",
    fee: 1200000,
    accessCode: "LYLIA-HSK1",
    docs: "Slide Pinyin chuẩn, bảng 150 từ vựng HSK 1, file nghe luyện âm.",
  },
  {
    id: "HSK2",
    label: "HSK 2",
    subtitle: "Mở rộng mẫu câu đời sống & phản xạ",
    fee: 1400000,
    accessCode: "LYLIA-HSK2",
    docs: "Bộ đề luyện nghe đọc HSK 2, sổ tay ngữ pháp, flashcards.",
  },
  {
    id: "HSK3",
    label: "HSK 3",
    subtitle: "Tường thuật, chủ đề học tập & công việc",
    fee: 1600000,
    accessCode: "LYLIA-HSK3",
    docs: "Tổng hợp 600 từ cốt lõi, bài tập viết đoạn, mock test HSK 3.",
  },
  {
    id: "HSK4",
    label: "HSK 4",
    subtitle: "Lập luận, đọc hiểu sâu & bứt tốc điểm thi",
    fee: 1800000,
    accessCode: "LYLIA-HSK4",
    docs: "Chiến lược làm bài HSK 4, ngân hàng đề thi thử, từ vựng đồng nghĩa.",
  },
];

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

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  const [selectedLevel, setSelectedLevel] = useState("HSK1");
  const [sessions, setSessions] = useState(12);
  const [studentName, setStudentName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [unlockCode, setUnlockCode] = useState("");
  const [unlockedLevel, setUnlockedLevel] = useState(null);

  const levelObj = useMemo(
    () => LEVELS.find((l) => l.id === selectedLevel) || LEVELS[0],
    [selectedLevel]
  );

  const totalFee = useMemo(() => {
    const unit = levelObj.fee / 12;
    return Math.round(unit * Number(sessions || 12));
  }, [levelObj, sessions]);

  const cleanPhone = useMemo(() => String(ZALO_PHONE).replace(/\D/g, ""), []);

  const zaloUrl = useMemo(() => {
    const text = encodeURIComponent(
      `Xin chào LYLIA CHINESE (莉莉中文), tôi là ${studentName || "học viên"} (${phone || "SĐT"}). Quan tâm ${levelObj.label}, ${sessions} buổi, tạm tính ${totalFee.toLocaleString("vi-VN")} VNĐ.`
    );
    return `https://zalo.me/${cleanPhone}?text=${text}`;
  }, [cleanPhone, studentName, phone, levelObj, sessions, totalFee]);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatusMsg("");
    setSubmitting(true);

    const payload = {
      name: studentName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      note: note.trim(),
      level: levelObj.label,
      sessions: Number(sessions),
      totalFee,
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
          "Đã gửi đăng ký lên hệ thống. Bạn cũng có thể bấm nút Zalo bên dưới để được xếp lịch nhanh."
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
    const matched = LEVELS.find((l) => l.accessCode === normalized);
    setUnlockedLevel(matched || "INVALID");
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
              style={{
                textDecoration: "none",
                color: THEME.inkMuted,
                fontSize: 14,
              }}
            >
              Khóa học
            </a>
            <a
              href="#dang-ky"
              style={{
                textDecoration: "none",
                color: THEME.inkMuted,
                fontSize: 14,
              }}
            >
              Đăng ký
            </a>
            <a
              href="#tai-lieu"
              style={{
                textDecoration: "none",
                color: THEME.inkMuted,
                fontSize: 14,
              }}
            >
              Tài liệu
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Mở menu"
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                border: `1px solid ${THEME.border}`,
                background: "#FFFFFF",
                color: THEME.ink,
                fontSize: 18,
                cursor: "pointer",
              }}
            >
              {menuOpen ? "✕" : "☰"}
            </button>
          </nav>
        </div>

        {menuOpen && (
          <div
            style={{
              maxWidth: 980,
              margin: "0 auto",
              padding: "0 20px 14px",
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            <a
              href="#khoa-hoc"
              onClick={() => setMenuOpen(false)}
              style={{
                padding: "8px 14px",
                borderRadius: 999,
                background: THEME.bgSoft,
                color: THEME.ink,
                textDecoration: "none",
                fontSize: 14,
              }}
            >
              Lộ trình HSK 1–4
            </a>
            <a
              href="#dang-ky"
              onClick={() => setMenuOpen(false)}
              style={{
                padding: "8px 14px",
                borderRadius: 999,
                background: THEME.bgSoft,
                color: THEME.ink,
                textDecoration: "none",
                fontSize: 14,
              }}
            >
              Tính học phí &amp; đăng ký
            </a>
            <a
              href={zaloUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                padding: "8px 14px",
                borderRadius: 999,
                background: THEME.pinkPill,
                color: "#FFFFFF",
                textDecoration: "none",
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              Zalo {ZALO_PHONE}
            </a>
          </div>
        )}
      </header>

      <main style={{ maxWidth: 920, margin: "0 auto", padding: "44px 20px 64px" }}>
        {/* Hero */}
        <section style={{ textAlign: "center", marginBottom: 34 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 18px",
              borderRadius: 999,
              background: "#FFFFFF",
              border: `1px solid ${THEME.border}`,
              color: THEME.inkMuted,
              fontSize: 14,
              boxShadow: "0 6px 20px rgba(212, 136, 172, 0.12)",
            }}
          >
            <span style={{ color: THEME.pinkDeep }}>✦</span>
            <span>Nền tảng học tiếng Trung theo chuẩn HSK 3.0</span>
          </div>

          <h1
            style={{
              margin: "22px auto 14px",
              maxWidth: 760,
              fontSize: "clamp(34px, 6vw, 56px)",
              lineHeight: 1.14,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              fontFamily: '"Playfair Display", "Noto Serif SC", serif',
            }}
          >
            Chào mừng bạn đến với{" "}
            <span style={{ color: THEME.pinkText }}>Lylia Chinese</span>
          </h1>

          <p
            style={{
              margin: "0 auto 28px",
              maxWidth: 660,
              fontSize: "clamp(16px, 2.3vw, 20px)",
              lineHeight: 1.65,
              color: THEME.inkMuted,
            }}
          >
            Hành trình chinh phục tiếng Trung bắt đầu từ những bước nhỏ. Lylia
            Chinese đồng hành cùng bạn xây dựng nền tảng vững chắc, phát triển
            kỹ năng ngôn ngữ và tự tin sử dụng tiếng Trung.
          </p>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 14,
            }}
          >
            <a
              href="#khoa-hoc"
              style={{
                padding: "14px 26px",
                borderRadius: 16,
                background: THEME.pinkPill,
                color: "#FFFFFF",
                textDecoration: "none",
                fontWeight: 600,
                fontSize: 16,
                boxShadow: "0 10px 24px rgba(201, 122, 158, 0.28)",
              }}
            >
              Khám phá khóa học →
            </a>
            <a
              href="#dang-ky"
              style={{
                padding: "14px 26px",
                borderRadius: 16,
                background: "#FFFFFF",
                border: `1px solid ${THEME.border}`,
                color: THEME.ink,
                textDecoration: "none",
                fontWeight: 600,
                fontSize: 16,
              }}
            >
              Đăng ký học thử
            </a>
          </div>
        </section>

        {/* Showcase Card (giống khung Hán Ngữ Hiện Đại ở ảnh demo) */}
        <section
          style={{
            position: "relative",
            background: "#FFFFFF",
            borderRadius: 28,
            border: `1px solid ${THEME.border}`,
            padding: "28px 24px",
            marginBottom: 36,
            boxShadow: "0 18px 45px rgba(184, 74, 98, 0.08)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 18,
                  background: "#FCEEF4",
                  color: THEME.pinkDeep,
                  display: "grid",
                  placeItems: "center",
                  fontFamily: '"Noto Serif SC", serif',
                  fontWeight: 700,
                  fontSize: 20,
                }}
              >
                莉莉
              </div>
              <div>
                <div
                  style={{
                    fontSize: 12,
                    letterSpacing: 1.4,
                    color: THEME.pinkDeep,
                    fontWeight: 700,
                  }}
                >
                  HÁN NGỮ HIỆN ĐẠI
                </div>
                <div style={{ fontSize: 18, fontWeight: 600, marginTop: 2 }}>
                  你好 · 你最近好吗？
                </div>
              </div>
            </div>

            <div
              style={{
                padding: "8px 14px",
                borderRadius: 999,
                background: THEME.bgSoft,
                color: THEME.pinkDeep,
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              Kèm 1-1 &amp; nhóm nhỏ · HSK 1–4
            </div>
          </div>
        </section>

        {/* Lộ trình khóa học */}
        <section id="khoa-hoc" style={{ marginBottom: 32 }}>
          <h2 style={{ margin: "0 0 14px", fontSize: 22 }}>
            Lộ trình khóa học HSK 1–4
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: 14,
            }}
          >
            {LEVELS.map((lv) => {
              const active = lv.id === selectedLevel;
              return (
                <button
                  key={lv.id}
                  type="button"
                  onClick={() => setSelectedLevel(lv.id)}
                  style={{
                    textAlign: "left",
                    padding: 18,
                    borderRadius: 18,
                    background: active ? "#FFF2F7" : "#FFFFFF",
                    border: `1.5px solid ${active ? THEME.pinkDeep : THEME.border}`,
                    cursor: "pointer",
                    color: THEME.ink,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <strong style={{ fontSize: 17, color: THEME.pinkDeep }}>
                      {lv.label}
                    </strong>
                    <span style={{ fontSize: 12, color: THEME.inkMuted }}>
                      12 buổi chuẩn
                    </span>
                  </div>
                  <p
                    style={{
                      margin: "8px 0 10px",
                      fontSize: 13,
                      color: THEME.inkMuted,
                      lineHeight: 1.5,
                    }}
                  >
                    {lv.subtitle}
                  </p>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>
                    {lv.fee.toLocaleString("vi-VN")} VNĐ
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 1. Tính học phí */}
        <section
          style={{
            background: THEME.bgCard,
            border: `1px solid ${THEME.border}`,
            borderRadius: 20,
            padding: 24,
            marginBottom: 22,
          }}
        >
          <h2 style={{ margin: "0 0 14px", fontSize: 19 }}>
            1. Chọn trình độ &amp; tính học phí
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 14,
            }}
          >
            <label style={{ display: "grid", gap: 6, fontSize: 14 }}>
              <span>Trình độ</span>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                style={{
                  padding: 12,
                  borderRadius: 12,
                  border: `1px solid ${THEME.border}`,
                  background: "#FFFFFF",
                }}
              >
                {LEVELS.map((lv) => (
                  <option key={lv.id} value={lv.id}>
                    {lv.label}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: "grid", gap: 6, fontSize: 14 }}>
              <span>Số buổi</span>
              <input
                type="number"
                min={1}
                max={120}
                value={sessions}
                onChange={(e) => setSessions(e.target.value)}
                style={{
                  padding: 12,
                  borderRadius: 12,
                  border: `1px solid ${THEME.border}`,
                }}
              />
            </label>
          </div>

          <div style={{ marginTop: 16, fontSize: 16 }}>
            Tạm tính:{" "}
            <strong style={{ color: THEME.pinkDeep }}>
              {totalFee.toLocaleString("vi-VN")} VNĐ
            </strong>
          </div>
        </section>

        {/* 2. Đăng ký & gửi Zalo */}
        <section
          id="dang-ky"
          style={{
            background: THEME.bgCard,
            border: `1px solid ${THEME.border}`,
            borderRadius: 20,
            padding: 24,
            marginBottom: 22,
          }}
        >
          <h2 style={{ margin: "0 0 14px", fontSize: 19 }}>
            2. Đăng ký học thử &amp; gửi Zalo
          </h2>
          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
            <input
              type="text"
              required
              placeholder="Họ và tên học viên"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              style={{
                padding: 12,
                borderRadius: 12,
                border: `1px solid ${THEME.border}`,
              }}
            />
            <input
              type="tel"
              required
              placeholder="Số điện thoại / Zalo"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              style={{
                padding: 12,
                borderRadius: 12,
                border: `1px solid ${THEME.border}`,
              }}
            />
            <input
              type="email"
              placeholder="Email (tùy chọn)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                padding: 12,
                borderRadius: 12,
                border: `1px solid ${THEME.border}`,
              }}
            />
            <input
              type="text"
              placeholder="Khung giờ mong muốn / ghi chú (tùy chọn)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              style={{
                padding: 12,
                borderRadius: 12,
                border: `1px solid ${THEME.border}`,
              }}
            />

            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 4 }}>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  padding: "12px 20px",
                  borderRadius: 12,
                  border: "none",
                  background: THEME.pinkDeep,
                  color: "#FFFFFF",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {submitting ? "Đang gửi..." : "Gửi đăng ký"}
              </button>

              <a
                href={zaloUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  padding: "12px 20px",
                  borderRadius: 12,
                  border: `1px solid ${THEME.pinkDeep}`,
                  color: THEME.pinkDeep,
                  textDecoration: "none",
                  fontWeight: 600,
                }}
              >
                Mở Zalo ({ZALO_PHONE})
              </a>
            </div>
          </form>

          {statusMsg && (
            <p style={{ marginTop: 14, marginBottom: 0, color: THEME.inkMuted }}>
              {statusMsg}
            </p>
          )}
        </section>

        {/* 3. Cổng tài liệu HSK 1–4 */}
        <section
          id="tai-lieu"
          style={{
            background: THEME.bgCard,
            border: `1px solid ${THEME.border}`,
            borderRadius: 20,
            padding: 24,
          }}
        >
          <h2 style={{ margin: "0 0 14px", fontSize: 19 }}>
            3. Cổng tài liệu HSK 1–4
          </h2>
          <form onSubmit={handleUnlock} style={{ display: "flex", gap: 10 }}>
            <input
              type="text"
              placeholder="Nhập mã (vd: LYLIA-HSK1)"
              value={unlockCode}
              onChange={(e) => setUnlockCode(e.target.value)}
              style={{
                flex: 1,
                padding: 12,
                borderRadius: 12,
                border: `1px solid ${THEME.border}`,
              }}
            />
            <button
              type="submit"
              style={{
                padding: "12px 20px",
                borderRadius: 12,
                border: "none",
                background: THEME.ink,
                color: "#FFFFFF",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Mở khóa
            </button>
          </form>

          {unlockedLevel === "INVALID" && (
            <p style={{ marginTop: 12, marginBottom: 0, color: "#A62626" }}>
              Mã không hợp lệ. Vui lòng kiểm tra lại với giáo viên.
            </p>
          )}

          {unlockedLevel && unlockedLevel !== "INVALID" && (
            <div
              style={{
                marginTop: 14,
                padding: 14,
                borderRadius: 12,
                background: THEME.bgSoft,
                color: THEME.ink,
              }}
            >
              Đã mở khóa học liệu <strong>{unlockedLevel.label}</strong>:{" "}
              {unlockedLevel.docs}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
