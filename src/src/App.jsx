import React, { useMemo, useState } from "react";

const APPS_SCRIPT_URL =
  import.meta.env.VITE_APPS_SCRIPT_URL ||
  "https://script.google.com/macros/s/AKfycbyheI8h3QuHd6oRIbEy3bgaskkNnaw0VT599C_Z2ohWjXo8QEDsViy_PSQIwTSRvhQf/exec";

const ZALO_PHONE = import.meta.env.VITE_ZALO_PHONE || "0395194601";

const COURSES = [
  { id: "HSK1", label: "HSK 1 · 基础入门", price: 1200000, code: "LYLIA1" },
  { id: "HSK2", label: "HSK 2 · 日常交流", price: 1500000, code: "LYLIA2" },
  { id: "HSK3", label: "HSK 3 · 进阶表达", price: 1800000, code: "LYLIA3" },
  { id: "HSK4", label: "HSK 4 · 系统提升", price: 2200000, code: "LYLIA4" },
];

const SCHEDULE_SLOTS = [
  "T2 / T4 / T6 · 19:30 - 21:00",
  "T3 / T5 / CN · 20:00 - 21:30",
  "Cuối tuần · 09:00 - 11:00",
];

export default function App() {
  const [selectedLevel, setSelectedLevel] = useState("HSK1");
  const [sessions, setSessions] = useState(12);
  const [slot, setSlot] = useState(SCHEDULE_SLOTS[0]);
  const [studentName, setStudentName] = useState("");
  const [contact, setContact] = useState("");
  const [orderCode, setOrderCode] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [accessInput, setAccessInput] = useState("");
  const [unlockedCourse, setUnlockedCourse] = useState(null);

  const course = useMemo(
    () => COURSES.find((c) => c.id === selectedLevel) || COURSES[0],
    [selectedLevel]
  );

  const totalFee = useMemo(
    () => Math.round((course.price / 12) * sessions),
    [course, sessions]
  );

  const zaloSummary = useMemo(() => {
    const lines = [
      "LYLIA CHINESE · 莉莉中文",
      orderCode ? `Mã đơn: ${orderCode}` : null,
      `Học viên: ${studentName || "(chưa điền)"}`,
      `Liên hệ: ${contact || "(chưa điền)"}`,
      `Khóa: ${course.label} (${sessions} buổi)`,
      `Lịch: ${slot}`,
      `Tạm tính: ${totalFee.toLocaleString("vi-VN")}đ`,
    ].filter(Boolean);
    return lines.join(" | ");
  }, [orderCode, studentName, contact, course, sessions, slot, totalFee]);

  const zaloHref = `https://zalo.me/${ZALO_PHONE}?text=${encodeURIComponent(zaloSummary)}`;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!studentName.trim() || !contact.trim()) {
      setStatusMsg("Vui lòng nhập họ tên và số điện thoại/Zalo.");
      return;
    }

    const code = `LC-${Date.now().toString().slice(-6)}`;
    setOrderCode(code);
    setSubmitting(true);
    setStatusMsg("Đang gửi đăng ký...");

    const payload = {
      orderCode: code,
      studentName: studentName.trim(),
      contact: contact.trim(),
      level: course.id,
      sessions,
      slot,
      totalFee,
      createdAt: new Date().toISOString(),
    };

    try {
      await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      setStatusMsg(`Đã gửi đơn ${code}. Kiểm tra Google Sheets/Gmail hoặc bấm mở Zalo.`);
    } catch {
      setStatusMsg(`Chưa gửi tự động được, bạn vẫn có thể bấm Zalo (${ZALO_PHONE}) kèm mã ${code}.`);
    } finally {
      setSubmitting(false);
    }
  }

  function handleUnlock(e) {
    e.preventDefault();
    const normalized = accessInput.trim().toUpperCase();
    const matched = COURSES.find((c) => c.code === normalized);
    setUnlockedCourse(matched || null);
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#FAF7F5",
        color: "#241E1C",
        fontFamily: "'Be Vietnam Pro', 'Noto Sans SC', sans-serif",
        padding: "32px 16px 64px",
      }}
    >
      <div style={{ maxWidth: 820, margin: "0 auto" }}>
        <header style={{ marginBottom: 28, borderBottom: "1px solid #E5DDD7", paddingBottom: 18 }}>
          <div style={{ fontSize: 12, letterSpacing: "0.14em", color: "#8C6D62" }}>
            <span style={{ fontFamily: "'Noto Serif SC', serif" }}>莉莉中文</span> · MVP
          </div>
          <h1
            style={{
              margin: "6px 0 4px",
              fontFamily: "'Playfair Display', serif",
              fontWeight: 500,
              fontSize: 34,
            }}
          >
            LYLIA CHINESE
          </h1>
          <p style={{ margin: 0, color: "#5E524D", fontSize: 14 }}>
            Đăng ký khóa học, ước tính học phí, lịch học & cổng tài liệu theo mã khóa.
          </p>
        </header>

        <section
          style={{
            background: "#FFFFFF",
            border: "1px solid #E5DDD7",
            borderRadius: 12,
            padding: 20,
            marginBottom: 20,
          }}
        >
          <h2 style={{ margin: "0 0 12px", fontSize: 18 }}>1. Chọn khóa & tính học phí</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
            {COURSES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedLevel(c.id)}
                style={{
                  padding: "8px 14px",
                  borderRadius: 999,
                  border: "1px solid #241E1C",
                  background: selectedLevel === c.id ? "#241E1C" : "transparent",
                  color: selectedLevel === c.id ? "#FFFFFF" : "#241E1C",
                  cursor: "pointer",
                  fontSize: 13,
                }}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            <label style={{ fontSize: 13 }}>
              Số buổi ({sessions})
              <input
                type="range"
                min={6}
                max={24}
                step={2}
                value={sessions}
                onChange={(e) => setSessions(Number(e.target.value))}
                style={{ width: "100%", display: "block", marginTop: 6 }}
              />
            </label>
            <label style={{ fontSize: 13 }}>
              Ca học dự kiến
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                style={{ width: "100%", padding: 8, marginTop: 6, borderRadius: 8, border: "1px solid #D5C9C2" }}
              >
                {SCHEDULE_SLOTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div style={{ marginTop: 14, fontSize: 15 }}>
            Tạm tính: <strong>{totalFee.toLocaleString("vi-VN")} VNĐ</strong>
          </div>
        </section>

        <section
          style={{
            background: "#FFFFFF",
            border: "1px solid #E5DDD7",
            borderRadius: 12,
            padding: 20,
            marginBottom: 20,
          }}
        >
          <h2 style={{ margin: "0 0 12px", fontSize: 18 }}>2. Đăng ký & gửi Zalo</h2>
          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
            <input
              type="text"
              placeholder="Họ và tên học viên"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: "1px solid #D5C9C2" }}
            />
            <input
              type="text"
              placeholder="Số điện thoại / Zalo"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: "1px solid #D5C9C2" }}
            />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  padding: "10px 18px",
                  borderRadius: 8,
                  border: "none",
                  background: "#241E1C",
                  color: "#FFFFFF",
                  cursor: "pointer",
                }}
              >
                {submitting ? "Đang gửi..." : "Gửi đăng ký"}
              </button>
              <a
                href={zaloHref}
                target="_blank"
                rel="noreferrer"
                style={{
                  padding: "10px 18px",
                  borderRadius: 8,
                  border: "1px solid #241E1C",
                  color: "#241E1C",
                  textDecoration: "none",
                }}
              >
                Mở Zalo ({ZALO_PHONE})
              </a>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(zaloSummary);
                  setStatusMsg("Đã sao chép nội dung đơn.");
                }}
                style={{
                  padding: "10px 14px",
                  borderRadius: 8,
                  border: "1px solid #D5C9C2",
                  background: "#FAF7F5",
                  cursor: "pointer",
                }}
              >
                Sao chép nội dung
              </button>
            </div>
          </form>
          {statusMsg && <p style={{ marginTop: 12, fontSize: 13, color: "#5E524D" }}>{statusMsg}</p>}
        </section>

        <section
          style={{
            background: "#FFFFFF",
            border: "1px solid #E5DDD7",
            borderRadius: 12,
            padding: 20,
          }}
        >
          <h2 style={{ margin: "0 0 12px", fontSize: 18 }}>3. Cổng mã truy cập tài liệu (HSK1–HSK4)</h2>
          <form onSubmit={handleUnlock} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              type="text"
              placeholder="Nhập mã khóa (vd: LYLIA1)"
              value={accessInput}
              onChange={(e) => setAccessInput(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: "1px solid #D5C9C2", minWidth: 220 }}
            />
            <button
              type="submit"
              style={{
                padding: "10px 16px",
                borderRadius: 8,
                border: "none",
                background: "#8C6D62",
                color: "#FFFFFF",
                cursor: "pointer",
              }}
            >
              M
