import React, { useEffect, useMemo, useState } from "react";

const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || "";
const ZALO_PHONE = import.meta.env.VITE_ZALO_PHONE || "0395194601";
const SUPABASE_READY = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);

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
  availBg: "#FCEBF3",
  availText: "#B45382",
  bookedBg: "#F3EFF2",
  bookedText: "#8C828A",
};

const DAYS = [
  { id: 1, label: "Thứ 2" },
  { id: 2, label: "Thứ 3" },
  { id: 3, label: "Thứ 4" },
  { id: 4, label: "Thứ 5" },
  { id: 5, label: "Thứ 6" },
  { id: 6, label: "Thứ 7" },
  { id: 7, label: "Chủ nhật" },
];

const BASE_SHIFTS = [
  { id: "ca-1", name: "Ca 1", start: "08:00", end: "09:30", defaultStatus: "available" },
  { id: "ca-2", name: "Ca 2", start: "09:30", end: "11:00", defaultStatus: "available" },
  { id: "ca-extra-am", name: "Ca phụ sáng", start: "11:00", end: "12:30", defaultStatus: "booked" },
  { id: "ca-3", name: "Ca 3", start: "14:30", end: "16:00", defaultStatus: "available" },
  { id: "ca-4", name: "Ca 4", start: "16:00", end: "17:30", defaultStatus: "available" },
  { id: "ca-eve", name: "Ca tối", start: "19:30", end: "21:00", defaultStatus: "booked" },
  { id: "ca-5", name: "Ca 5", start: "22:00", end: "23:30", defaultStatus: "available" },
];

function createInitialSchedule() {
  const map = {};
  for (const d of DAYS) {
    map[d.id] = BASE_SHIFTS.map((s) => ({
      id: `${d.id}-${s.id}`,
      name: s.name,
      start: s.start,
      end: s.end,
      dayOfWeek: d.id,
      status: s.defaultStatus,
      hasDayOverride: false,
    }));
  }
  return map;
}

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
  { code: "LYLIA-HSK1-N01", courseId: "hsk1", status: "active" },
  { code: "LYLIA-HSK1-S01", courseId: "hsk1", status: "active" },
  { code: "LYLIA-HSK2-N01", courseId: "hsk2", status: "active" },
  { code: "LYLIA-HSK3-N01", courseId: "hsk3", status: "active" },
  { code: "LYLIA-HSK4-N01", courseId: "hsk4", status: "active" },
  { code: "LYLIA-HSK13-N01", courseId: "combo-hsk1-3", status: "active" },
];

const ALL = [...COURSES, COMBO];
const NAV = [
  ["home", "Trang chủ"],
  ["courses", "Khóa học"],
  ["schedule", "Lịch học"],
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
  const [isMobile, setIsMobile] = useState(() => (typeof window !== "undefined" ? window.innerWidth < 720 : false));

  const [scheduleByDay, setScheduleByDay] = useState(createInitialSchedule);
  const [activeDay, setActiveDay] = useState(1);
  const [selectedShift, setSelectedShift] = useState(null);
  const [shiftCourse, setShiftCourse] = useState("HSK1");
  const [shiftFormat, setShiftFormat] = useState("Online");
  const [shiftClassType, setShiftClassType] = useState("Nhóm 3–5 người");
  const [shiftName, setShiftName] = useState("");
  const [shiftPhone, setShiftPhone] = useState("");
  const [shiftNote, setShiftNote] = useState("");
  const [shiftNotice, setShiftNotice] = useState("");
  const [requests, setRequests] = useState([]);

  const [adminSession] = useState({ isVerifiedAdmin: false });
  const [adminEditorOpen, setAdminEditorOpen] = useState(false);
  const [newShiftName, setNewShiftName] = useState("");
  const [newShiftStart, setNewShiftStart] = useState("18:00");
  const [newShiftEnd, setNewShiftEnd] = useState("19:30");

  const [selectedId, setSelectedId] = useState("hsk1");
  const [mode, setMode] = useState("group");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [auth, setAuth] = useState(null);
  const [loginCode, setLoginCode] = useState("");
  const [loginErr, setLoginErr] = useState("");

  useEffect(() => {
    const onHash = () => setNav(readHash());
    const onResize = () => setIsMobile(window.innerWidth < 720);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const go = (r, p = "") => {
    window.location.hash = p ? `#/${r}/${p}` : `#/${r}`;
    setNav({ route: r, param: p });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const dayShifts = scheduleByDay[activeDay] || [];
  const hasAnyDayOverride = dayShifts.some((s) => s.hasDayOverride);
  const active = useMemo(() => ALL.find((x) => x.id === selectedId) || COURSES[0], [selectedId]);
  const detail = useMemo(() => COURSES.find((x) => x.id === param) || COURSES[0], [param]);
  const modeLabel = mode === "one" ? "1:1" : "Nhóm 3–5 người";
  const fee = mode === "one" ? active.oneFee : active.groupFee;

  function handlePickShift(shift) {
    if (shift.status !== "available") return;
    setSelectedShift(shift);
    setShiftNotice("");
  }

  function handleSubmitShiftRequest(e) {
    e.preventDefault();
    if (!selectedShift) return;
    setRequests((prev) => [
      {
        id: `req-${Date.now()}`,
        dayLabel: DAYS.find((d) => d.id === selectedShift.dayOfWeek)?.label || "",
        shiftLabel: `${selectedShift.name} (${selectedShift.start} – ${selectedShift.end})`,
        course: shiftCourse,
        format: shiftFormat,
        classType: shiftClassType,
        studentName: shiftName.trim(),
        phone: shiftPhone.trim(),
        note: shiftNote.trim(),
        status: "pending",
      },
      ...prev,
    ]);
    setShiftNotice("Đăng ký thành công, Lylia sẽ liên hệ xác nhận lịch học với bạn");
    setShiftName("");
    setShiftPhone("");
    setShiftNote("");
  }

  function guardAdminAction() {
    if (!SUPABASE_READY || !adminSession.isVerifiedAdmin) {
      setShiftNotice("Chưa có backend xác thực admin (Supabase + RLS): thao tác sửa/lưu lịch bị chặn.");
      return false;
    }
    return true;
  }

  function handleToggleShiftStatus(shiftId) {
    if (!guardAdminAction()) return;
    setScheduleByDay((prev) => ({
      ...prev,
      [activeDay]: (prev[activeDay] || []).map((s) =>
        s.id === shiftId ? { ...s, status: s.status === "available" ? "booked" : "available", hasDayOverride: true } : s
      ),
    }));
  }

  function handleAddShift(e) {
    e.preventDefault();
    if (!guardAdminAction() || !newShiftName.trim()) return;
    setScheduleByDay((prev) => ({
      ...prev,
      [activeDay]: [
        ...(prev[activeDay] || []),
        { id: `${activeDay}-${Date.now()}`, name: newShiftName.trim(), start: newShiftStart, end: newShiftEnd, dayOfWeek: activeDay, status: "available", hasDayOverride: true },
      ],
    }));
    setNewShiftName("");
  }

  function handleReviewRequest(reqId, nextStatus) {
    if (!guardAdminAction()) return;
    setRequests((prev) => prev.map((r) => (r.id === reqId ? { ...r, status: nextStatus } : r)));
  }

  async function onSubmitCourse(e) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      if (APPS_SCRIPT_URL) {
        await fetch(APPS_SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, phone, email, note, level: active.label, mode: modeLabel, totalFee: fee }),
        });
        setMsg("Đăng ký thành công, Lylia sẽ liên hệ xác nhận lịch học với bạn");
      } else {
        setMsg("Chưa cấu hình VITE_APPS_SCRIPT_URL; bạn có thể liên hệ trực tiếp qua Zalo.");
      }
    } finally {
      setBusy(false);
    }
  }

  function handleLogin(e) {
    e.preventDefault();
    const hit = STUDENT_CODES.find((x) => x.code === loginCode.trim().toUpperCase() && x.status === "active");
    if (!hit) return setLoginErr("Mã học viên không hợp lệ.");
    setLoginErr("");
    setAuth({ code: hit.code, course: ALL.find((c) => c.id === hit.courseId) || COURSES[0] });
    go("portal");
  }

  const card = { background: P.white, border: `1px solid ${P.border}`, borderRadius: 22, padding: 24 };
  const btnMain = { padding: "11px 18px", borderRadius: 14, border: "none", background: P.deep, color: P.white, fontWeight: 600, cursor: "pointer", textDecoration: "none" };
  const btnSub = { padding: "11px 18px", borderRadius: 14, border: `1px solid ${P.pink}`, background: P.white, color: P.ink, fontWeight: 600, cursor: "pointer", textDecoration: "none" };
  const inp = { padding: 11, borderRadius: 12, border: `1px solid ${P.border}`, background: P.white, color: P.ink, width: "100%", boxSizing: "border-box" };

  const renderScheduleSection = () => (
    <section style={{ ...card, background: `linear-gradient(180deg, ${P.white} 0%, #FFF3F8 100%)` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
        <div>
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.1, color: P.deep, background: P.pastel, padding: "4px 10px", borderRadius: 999 }}>LYLIA CHINESE</span>
          <h2 style={{ margin: "10px 0 4px", fontFamily: '"Playfair Display", serif', fontSize: 26, color: P.ink }}>LỊCH HỌC & KHUNG GIỜ CÒN TRỐNG</h2>
          <p style={{ margin: 0, color: P.soft, fontSize: 14 }}>Chọn thời gian phù hợp để bắt đầu hành trình học tiếng Trung cùng Lylia nhé!</p>
        </div>
        {SUPABASE_READY && adminSession.isVerifiedAdmin && (
          <button type="button" onClick={() => setAdminEditorOpen((v) => !v)} style={btnSub}>
            {adminEditorOpen ? "Đóng chỉnh sửa" : "Chỉnh sửa lịch học"}
          </button>
        )}
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 18, marginBottom: 14 }}>
        {DAYS.map((d) => {
          const activeTab = d.id === activeDay;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => { setActiveDay(d.id); setSelectedShift(null); }}
              style={{ padding: "8px 14px", borderRadius: 999, border: `1px solid ${activeTab ? P.deep : P.border}`, background: activeTab ? P.deep : P.white, color: activeTab ? P.white : P.ink, fontWeight: 600, fontSize: 13, cursor: "pointer" }}
            >
              {d.label}
            </button>
          );
        })}
      </div>

      {!hasAnyDayOverride && (
        <div style={{ background: "#EBF4FA", border: `1px solid ${P.blue}`, color: P.ink, borderRadius: 14, padding: "10px 14px", fontSize: 13, marginBottom: 14 }}>
          Đang hiển thị khung giờ trống chung (5 ca mặc định); quản trị viên cần thiết lập lịch theo ngày cụ thể trước khi xác nhận đăng ký.
        </div>
      )}

      {!isMobile ? (
        <div style={{ overflowX: "auto", borderRadius: 16, border: `1px solid ${P.border}`, background: P.white }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ background: P.pastel, color: P.ink, textAlign: "left" }}>
                <th style={{ padding: "12px 16px" }}>Ca học</th>
                <th style={{ padding: "12px 16px" }}>Thời gian</th>
                <th style={{ padding: "12px 16px" }}>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {dayShifts.map((s) => {
                const isAvail = s.status === "available";
                const isPicked = selectedShift?.id === s.id;
                return (
                  <tr
                    key={s.id}
                    onClick={() => handlePickShift(s)}
                    style={{ borderTop: `1px solid ${P.border}`, cursor: isAvail ? "pointer" : "default", background: isPicked ? "#FFF0F6" : P.white }}
                  >
                    <td style={{ padding: "13px 16px", fontWeight: 600 }}>{s.name}</td>
                    <td style={{ padding: "13px 16px", color: P.soft }}>{s.start} – {s.end}</td>
                    <td style={{ padding: "13px 16px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 999, fontSize: 13, fontWeight: 600, background: isAvail ? P.availBg : P.bookedBg, color: isAvail ? P.availText : P.bookedText }}>
                        {isAvail ? "✓ Còn trống" : "— Đã kín lịch"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {dayShifts.map((s) => {
            const isAvail = s.status === "available";
            return (
              <button
                key={s.id}
                type="button"
                disabled={!isAvail}
                onClick={() => handlePickShift(s)}
                style={{ textAlign: "left", padding: 14, borderRadius: 16, border: `1px solid ${isAvail ? P.pink : P.border}`, background: isAvail ? P.white : "#FAF7F9", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: isAvail ? "pointer" : "not-allowed" }}
              >
                <div>
                  <div style={{ fontWeight: 700, color: P.ink }}>{s.name}</div>
                  <div style={{ fontSize: 13, color: P.soft }}>{s.start} – {s.end}</div>
                </div>
                <span style={{ padding: "5px 11px", borderRadius: 999, fontSize: 12, fontWeight: 600, background: isAvail ? P.availBg : P.bookedBg, color: isAvail ? P.availText : P.bookedText }}>
                  {isAvail ? "✓ Còn trống" : "🔒 Đã kín lịch"}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginTop: 12, fontSize: 13, color: P.soft }}>
        <span><strong style={{ color: P.availText }}>● Màu hồng:</strong> Còn nhận học viên.</span>
        <span><strong style={{ color: P.bookedText }}>● Màu xám:</strong> Đã kín lịch.</span>
      </div>

      {selectedShift && (
        <form onSubmit={handleSubmitShiftRequest} style={{ marginTop: 18, padding: 18, borderRadius: 18, background: P.white, border: `1px solid ${P.pink}`, display: "grid", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <strong>Đăng ký ca: {DAYS.find((d) => d.id === selectedShift.dayOfWeek)?.label} · {selectedShift.name} ({selectedShift.start} – {selectedShift.end})</strong>
            <button type="button" onClick={() => setSelectedShift(null)} style={{ background: "none", border: "none", color: P.soft, cursor: "pointer" }}>Đóng</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 10 }}>
            <select value={shiftCourse} onChange={(e) => setShiftCourse(e.target.value)} style={inp}>
              <option value="HSK1">HSK1</option>
              <option value="HSK2">HSK2</option>
              <option value="HSK3">HSK3</option>
              <option value="HSK4">HSK4</option>
            </select>
            <select value={shiftFormat} onChange={(e) => setShiftFormat(e.target.value)} style={inp}>
              <option value="Online">Online</option>
              <option value="Trực tiếp">Trực tiếp</option>
            </select>
            <select value={shiftClassType} onChange={(e) => setShiftClassType(e.target.value)} style={inp}>
              <option value="Nhóm 3–5 người">Nhóm 3–5 người</option>
              <option value="1:1">1:1</option>
            </select>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 10 }}>
            <input required placeholder="Họ và tên" value={shiftName} onChange={(e) => setShiftName(e.target.value)} style={inp} />
            <input required type="tel" placeholder="Số điện thoại" value={shiftPhone} onChange={(e) => setShiftPhone(e.target.value)} style={inp} />
          </div>
          <input placeholder="Ghi chú (mục tiêu, trình độ...)" value={shiftNote} onChange={(e) => setShiftNote(e.target.value)} style={inp} />
          <button type="submit" style={btnMain}>Gửi yêu cầu đăng ký ca</button>
        </form>
      )}

      {shiftNotice && (
        <div style={{ marginTop: 12, padding: 12, borderRadius: 12, background: P.pastel, color: P.ink, fontWeight: 600, fontSize: 14 }}>{shiftNotice}</div>
      )}

      {SUPABASE_READY && adminSession.isVerifiedAdmin && adminEditorOpen && (
        <div style={{ marginTop: 18, padding: 16, borderRadius: 16, border: `1px dashed ${P.deep}`, background: P.white, display: "grid", gap: 12 }}>
          <strong>Quản trị lịch học (đã xác thực quyền admin)</strong>
          <form onSubmit={handleAddShift} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input placeholder="Tên ca mới" value={newShiftName} onChange={(e) => setNewShiftName(e.target.value)} style={{ ...inp, flex: 1, minWidth: 160 }} />
            <input type="time" value={newShiftStart} onChange={(e) => setNewShiftStart(e.target.value)} style={{ ...inp, width: 130 }} />
            <input type="time" value={newShiftEnd} onChange={(e) => setNewShiftEnd(e.target.value)} style={{ ...inp, width: 130 }} />
            <button type="submit" style={btnMain}>Thêm ca</button>
          </form>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {dayShifts.map((s) => (
              <button key={s.id} type="button" onClick={() => handleToggleShiftStatus(s.id)} style={{ ...btnSub, padding: "6px 12px", fontSize: 12 }}>
                {s.name}: {s.status === "available" ? "Đổi sang Đã kín" : "Đổi sang Còn trống"}
              </button>
            ))}
          </div>
          {requests.map((r) => (
            <div key={r.id} style={{ padding: 10, borderRadius: 10, background: P.bg, display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap", fontSize: 13 }}>
              <span><b>{r.studentName}</b> ({r.phone}) · {r.dayLabel} {r.shiftLabel} · {r.course} · {r.status}</span>
              <div style={{ display: "flex", gap: 6 }}>
                <button type="button" onClick={() => handleReviewRequest(r.id, "approved")} style={{ ...btnMain, padding: "5px 10px", fontSize: 12 }}>Xác nhận</button>
                <button type="button" onClick={() => handleReviewRequest(r.id, "rejected")} style={{ ...btnSub, padding: "5px 10px", fontSize: 12 }}>Từ chối</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(180deg, ${P.bg} 0%, ${P.pastel} 45%, ${P.bg} 100%)`, color: P.ink, fontFamily: '"Be Vietnam Pro", sans-serif' }}>
      <header style={{ position: "sticky", top: 0, zIndex: 20, background: "rgba(255,255,255,0.95)", borderBottom: `1px solid ${P.border}` }}>
        <div style={{ maxWidth: 1040, margin: "0 auto", padding: "12px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <button type="button" onClick={() => go("home")} style={{ background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
            <strong style={{ fontFamily: '"Playfair Display", serif', fontSize: 17 }}>LYLIA CHINESE</strong> <span style={{ color: P.deep }}>莉莉中文</span>
          </button>
          <nav style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {NAV.map(([r, l]) => (
              <button key={r} type="button" onClick={() => go(r)} style={{ padding: "7px 12px", borderRadius: 999, border: "none", cursor: "pointer", background: route === r ? P.pastel : "transparent", color: route === r ? P.ink : P.soft, fontWeight: route === r ? 600 : 500 }}>{l}</button>
            ))}
            <button type="button" onClick={() => go(auth ? "portal" : "login")} style={{ ...btnSub, padding: "7px 13px", borderRadius: 999, fontSize: 13 }}>{auth ? "Học viên" : "Đăng nhập"}</button>
          </nav>
        </div>
      </header>

      <main style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 20px 64px", display: "grid", gap: 22 }}>
        {route === "home" && (
          <>
            <section style={{ ...card, textAlign: "center" }}>
              <h1 style={{ margin: "0 0 10px", fontFamily: '"Playfair Display", serif', fontSize: "clamp(30px,5vw,44px)" }}>Chinh phục tiếng Trung cùng Lylia</h1>
              <p style={{ color: P.soft, margin: "0 auto 18px", maxWidth: 640 }}>Lộ trình HSK1–HSK4 rõ ràng, slide riêng, hỗ trợ online và trực tiếp.</p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <button type="button" onClick={() => go("schedule")} style={btnMain}>Xem lịch học & ca trống</button>
                <button type="button" onClick={() => go("courses")} style={btnSub}>Khám phá khóa học</button>
              </div>
            </section>
            {renderScheduleSection()}
          </>
        )}

        {route === "schedule" && renderScheduleSection()}

        {route === "courses" && (
          <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14 }}>
            {COURSES.map((c) => (
              <div key={c.id} style={card}>
                <strong style={{ color: P.deep, fontSize: 18 }}>{c.label}</strong>
                <div style={{ fontSize: 13, color: P.soft }}>{c.sessions} buổi cố định</div>
                <p style={{ fontSize: 14, color: P.soft }}>{c.sum}</p>
                <button type="button" onClick={() => go("course", c.id)} style={btnMain}>Xem chi tiết</button>
              </div>
            ))}
          </section>
        )}

        {route === "course" && (
          <section style={card}>
            <h1 style={{ margin: "0 0 8px", fontFamily: '"Playfair Display", serif' }}>{detail.label} ({detail.sessions} buổi)</h1>
            <p style={{ color: P.soft }}>{detail.sum}</p>
            <div style={{ marginBottom: 14 }}>Nhóm 3–5: <b>{vnd(detail.groupFee)}</b> · 1:1: <b>{vnd(detail.oneFee)}</b></div>
            <button type="button" onClick={() => { setSelectedId(detail.id); go("register-course"); }} style={btnMain}>Đăng ký {detail.label}</button>
          </section>
        )}

        {route === "tutor" && (
          <section style={card}>
            <h1 style={{ margin: "0 0 8px", fontFamily: '"Playfair Display", serif' }}>Giới thiệu gia sư</h1>
            <p style={{ color: P.soft, lineHeight: 1.7 }}>LYLIA CHINESE đồng hành từ HSK1 đến HSK4 với slide thiết kế riêng và kiểm tra sau từng giai đoạn.</p>
          </section>
        )}

        {route === "materials" && (
          <section style={card}>
            <h1 style={{ margin: "0 0 8px", fontFamily: '"Playfair Display", serif' }}>Tài liệu chung HSK 1–4</h1>
            <iframe src={`https://drive.google.com/embeddedfolderview?id=${PUBLIC_DRIVE_ID}#list`} title="Tài liệu chung" style={{ width: "100%", height: 380, border: `1px solid ${P.border}`, borderRadius: 14 }} />
          </section>
        )}

        {route === "register-course" && (
          <section style={card}>
            <h1 style={{ margin: "0 0 8px", fontFamily: '"Playfair Display", serif' }}>Đăng ký khóa học</h1>
            <form onSubmit={onSubmitCourse} style={{ display: "grid", gap: 12 }}>
              <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} style={inp}>
                {ALL.map((c) => <option key={c.id} value={c.id}>{c.label} ({c.sessions} buổi)</option>)}
              </select>
              <select value={mode} onChange={(e) => setMode(e.target.value)} style={inp}>
                <option value="group">Nhóm 3–5 người</option>
                <option value="one">1:1</option>
              </select>
              <input required placeholder="Họ và tên" value={name} onChange={(e) => setName(e.target.value)} style={inp} />
              <input required type="tel" placeholder="Số điện thoại / Zalo" value={phone} onChange={(e) => setPhone(e.target.value)} style={inp} />
              <input type="email" placeholder="Email (tùy chọn)" value={email} onChange={(e) => setEmail(e.target.value)} style={inp} />
              <input placeholder="Ghi chú" value={note} onChange={(e) => setNote(e.target.value)} style={inp} />
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button type="submit" disabled={busy} style={btnMain}>{busy ? "Đang gửi..." : "Gửi đăng ký"}</button>
                <a href={`https://zalo.me/${ZALO_PHONE}`} target="_blank" rel="noreferrer" style={btnSub}>Mở Zalo</a>
              </div>
            </form>
            {msg && <p style={{ color: P.deep, marginTop: 12, fontWeight: 600 }}>{msg}</p>}
          </section>
        )}

        {route === "login" && (
          <section style={{ ...card, maxWidth: 480 }}>
            <h1 style={{ margin: "0 0 10px", fontFamily: '"Playfair Display", serif' }}>Đăng nhập học viên</h1>
            <form onSubmit={handleLogin} style={{ display: "grid", gap: 12 }}>
              <input required placeholder="Mã học viên (vd: LYLIA-HSK1-N01)" value={loginCode} onChange={(e) => setLoginCode(e.target.value)} style={inp} />
              <button type="submit" style={btnMain}>Vào khu vực học tập</button>
            </form>
            {loginErr && <p style={{ color: "#A62626" }}>{loginErr}</p>}
          </section>
        )}

        {route === "portal" && (
          <section style={card}>
            <h1 style={{ margin: "0 0 8px", fontFamily: '"Playfair Display", serif' }}>Khu vực học tập</h1>
            {auth ? (
              <>
                <p>Mã: <b>{auth.code}</b> · Khóa: <b>{auth.course.label}</b></p>
                <iframe src={`https://drive.google.com/embeddedfolderview?id=${PRIVATE_DRIVE_ID}#list`} title="Khu vực học viên" style={{ width: "100%", height: 380, border: `1px solid ${P.border}`, borderRadius: 14 }} />
              </>
            ) : (
              <button type="button" onClick={() => go("login")} style={btnMain}>Đăng nhập học viên</button>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
