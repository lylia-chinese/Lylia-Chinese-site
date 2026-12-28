import React, { useMemo, useState } from "react";

const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || "";
const ZALO_PHONE = import.meta.env.VITE_ZALO_PHONE || "0395194601";

const LEVELS = [
  { id: "HSK1", label: "HSK 1", fee: 1200000, accessCode: "LYLIA-HSK1" },
  { id: "HSK2", label: "HSK 2", fee: 1400000, accessCode: "LYLIA-HSK2" },
  { id: "HSK3", label: "HSK 3", fee: 1600000, accessCode: "LYLIA-HSK3" },
  { id: "HSK4", label: "HSK 4", fee: 1800000, accessCode: "LYLIA-HSK4" },
];

export default function App() {
  const [selectedLevel, setSelectedLevel] = useState("HSK1");
  const [sessions, setSessions] = useState(12);
  const [studentName, setStudentName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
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

  const zaloUrl = useMemo(() => {
    const cleanPhone = String(ZALO_PHONE).replace(/\D/g, "");
    const text = encodeURIComponent(
      `Xin chào LYLIA CHINESE (莉莉中文), tôi là ${studentName || "học viên"} (${phone || "SĐT"}). Quan tâm ${levelObj.label}, ${sessions} buổi, tạm tính ${totalFee.toLocaleString("vi-VN")} VNĐ.`
    );
    return `https://zalo.me/${cleanPhone}?text=${text}`;
  }, [studentName, phone, levelObj, sessions, totalFee]);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatusMsg("");
    setSubmitting(true);

    const payload = {
      name: studentName.trim(),
      phone: phone.trim(),
      email: email.trim(),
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
        setStatusMsg("Đã gửi đăng ký lên hệ thống. Bạn cũng có thể bấm nút Zalo bên dưới để trao đổi nhanh.");
      } else {
        setStatusMsg("Chưa cấu hình VITE_APPS_SCRIPT_URL. Hãy bấm nút Zalo để gửi thông tin trực tiếp.");
      }
    } catch {
      setStatusMsg("Gửi tự động gặp sự cố, vui lòng bấm nút Zalo bên dưới để gửi đăng ký.");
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

  const pinkBg = "#FFF5F7";
  const cardBg = "#FFFFFF";
  const borderPink = "#F3D5DC";
  const accentPink = "#B84A62";
  const inkDark = "#2B1E23";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: pinkBg,
        color: inkDark,
        fontFamily: '"Be Vietnam Pro", "Noto Sans SC", sans-serif',
        padding: "32px 16px",
      }}
    >
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <header style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 13, letterSpacing: 1.5, color: accentPink }}>
            <span style={{ fontFamily: '"Noto Serif SC", serif' }}>莉莉中文</span> · LYLIA CHINESE
          </div>
          <h1
            style={{
              margin: "6px 0 8px",
              fontSize: 32,
              fontFamily: '"Playfair Display", "Noto Serif SC", serif',
            }}
          >
            Đăng ký khóa học &amp; học liệu HSK 1–4
          </h1>
          <p style={{ margin: 0, color: "#6E555E" }}>
            Tính học phí dự kiến, đồng bộ Google Sheets qua Apps Script và mở tài liệu theo mã khóa.
          </p>
        </header>

        <section
          style={{
            background: cardBg,
            border: `1px solid ${borderPink}`,
            borderRadius: 12,
            padding: 20,
            marginBottom: 20,
          }}
        >
          <h2 style={{ margin: "0 0 12px", fontSize: 18 }}>1. Chọn trình độ &amp; tính học phí</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label style={{ display: "grid", gap: 6 }}>
              <span>Trình độ</span>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                style={{ padding: 10, borderRadius: 8, border: `1px solid ${borderPink}` }}
              >
                {LEVELS.map((lv) => (
                  <option key={lv.id} value={lv.id}>
                    {lv.label}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span>Số buổi</span>
              <input
                type="number"
                min={1}
                max={120}
                value={sessions}
                onChange={(e) => setSessions(e.target.value)}
                style={{ padding: 10, borderRadius: 8, border: `1px solid ${borderPink}` }}
              />
            </label>
          </div>

          <div style={{ marginTop: 14, fontSize: 15 }}>
            Tạm tính: <strong>{totalFee.toLocaleString("vi-VN")} VNĐ</strong>
          </div>
        </section>

        <section
          style={{
            background: cardBg,
            border: `1px solid ${borderPink}`,
            borderRadius: 12,
            padding: 20,
            marginBottom: 20,
          }}
        >
          <h2 style={{ margin: "0 0 12px", fontSize: 18 }}>2. Đăng ký &amp; gửi Zalo</h2>
          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
            <input
              type="text"
              required
              placeholder="Họ và tên học viên"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: `1px solid ${borderPink}` }}
            />
            <input
              type="tel"
              required
              placeholder="Số điện thoại / Zalo"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: `1px solid ${borderPink}` }}
            />
            <input
              type="email"
              placeholder="Email (tùy chọn)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: `1px solid ${borderPink}` }}
            />

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  padding: "10px 16px",
                  borderRadius: 8,
                  border: "none",
                  background: accentPink,
                  color: "#FFFFFF",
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
                  padding: "10px 16px",
                  borderRadius: 8,
                  border: `1px solid ${accentPink}`,
                  color: accentPink,
                  textDecoration: "none",
                }}
              >
                Mở Zalo ({ZALO_PHONE})
              </a>
            </div>
          </form>

          {statusMsg && (
            <p style={{ marginTop: 12, marginBottom: 0, color: "#5C4049" }}>{statusMsg}</p>
          )}
        </section>

        <section
          style={{
            background: cardBg,
            border: `1px solid ${borderPink}`,
            borderRadius: 12,
            padding: 20,
          }}
        >
          <h2 style={{ margin: "0 0 12px", fontSize: 18 }}>3. Cổng tài liệu HSK 1–4</h2>
          <form onSubmit={handleUnlock} style={{ display: "flex", gap: 10 }}>
            <input
              type="text"
              placeholder="Nhập mã (vd: LYLIA-HSK1)"
              value={unlockCode}
              onChange={(e) => setUnlockCode(e.target.value)}
              style={{ flex: 1, padding: 10, borderRadius: 8, border: `1px solid ${borderPink}` }}
            />
            <button
              type="submit"
              style={{
                padding: "10px 16px",
                borderRadius: 8,
                border: "none",
                background: inkDark,
                color: "#FFFFFF",
                cursor: "pointer",
              }}
            >
              Mở khóa
            </button>
          </form>

          {unlockedLevel === "INVALID" && (
            <p style={{ marginTop: 10, marginBottom: 0, color: "#A62626" }}>
              Mã không hợp lệ. Vui lòng kiểm tra lại với giáo viên.
            </p>
          )}

          {unlockedLevel && unlockedLevel !== "INVALID" && (
            <p style={{ marginTop: 10, marginBottom: 0, color: "#1E6B3A" }}>
              Đã mở khóa học liệu <strong>{unlockedLevel.label}</strong>.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
