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

const TRIAL_SLOTS = [
  "Ca 1: 8h00–9h30 AM",
  "Ca 2: 9h30–11h00 AM",
  "Ca 3: 14h30–16h00 PM",
  "Ca 4: 16h00–17h30 PM",
  "Ca 5: 22h00–23h30 PM",
];

// state: "open" | "need_group" | "group_full" | "busy"
const OPEN_SHIFTS = [
  {
    slot: "Ca 1: 8h00–9h30 AM",
    days: "T2 / T4 / T6",
    format: "Online (Google Meet / Zoom)",
    state: "open",
    course: "Mở lớp mới HSK 1–4",
    groupNote: "Trống 5/5 slot",
    detail: "Nhận cả 1:1 lẫn ghép nhóm mới",
  },
  {
    slot: "Ca 2: 9h30–11h00 AM",
    days: "T3 / T5 / CN",
    format: "Online (Google Meet / Zoom)",
    state: "need_group",
    course: "Nhóm HSK 1",
    groupNote: "Thiếu 2/5 slot nhóm",
    detail: "Đã có 3 học viên, cần thêm 1–2 bạn",
  },
  {
    slot: "Ca 3: 14h30–16h00 PM",
    days: "T2 / T4 / T6",
    format: "Trực tiếp (Hòa Lạc / Hà Nội)",
    state: "group_full",
    course: "Nhóm HSK 2",
    groupNote: "Đã đủ 5/5 slot nhóm",
    detail: "Ngừng nhận nhóm, chỉ còn 1:1 nếu khớp lịch",
  },
  {
    slot: "Ca 4: 16h00–17h30 PM",
    days: "T3 / T5 / T7",
    format: "Trực tiếp / Online",
    state: "busy",
    course: "Lịch gia sư cố định",
    groupNote: "Đang bận / Kín ca",
    detail: "Chưa nhận thêm học viên mới",
  },
  {
    slot: "Ca 5: 22h00–23h30 PM",
    days: "Hằng ngày",
    format: "Online (Google Meet / Zoom)",
    state: "need_group",
    course: "Nhóm HSK 1–3",
    groupNote: "Thiếu 1/5 slot nhóm",
    detail: "Ưu tiên học viên đi làm / ca tối muộn",
  },
];

const SHIFT_META = {
  open: { label: "Còn trống", bg: "#FCEEF4", color: "#A94A78", border: "#F3C6DC", canPick: true },
  need_group: { label: "Thiếu slot nhóm", bg: "#F7D9E8", color: "#8F2D5D", border: "#E59EC2", canPick: true },
  group_full: { label: "Đủ slot nhóm", bg: "#EFE3EA", color: "#6F4E62", border: "#D7BACB", canPick: false },
  busy: { label: "Bận / Kín lịch", bg: "#E7DCE3", color: "#665563", border: "#CCB8C5", canPick: false },
};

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
  const [trialSlot, setTrialSlot] = useState(TRIAL_SLOTS[0]);
  const [trialFormat, setTrialFormat] = useState("Online (Google Meet / Zoom)");
  const [shiftFilter, setShiftFilter] = useState("all");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [auth, setAuth] = useState(null);
  const [loginName, setLoginName] = useState("");
  const [loginCode, setLoginCode] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [unlockCode, setUnlockCode] = useState("");
  const [unlocked, setUnlocked] = useState(null);
  const [openMatId, setOpenMatId] = useState("m1");
  const [openPortalId, setOpenPortalId] = useState("p1");
  const [showAnswers, setShowAnswers] = useState({});

  useEffect(() => {
    const onHash = () => {
      setNav(readHash());
      setMenuOpen(false);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const go = (r, p = "") => {
    window.location.hash = p ? `#/${r}/${p}` : `#/${r}`;
    setNav({ route: r, param: p });
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const active = useMemo(() => ALL.find((x) => x.id === selectedId) || COURSES[0], [selectedId]);
  const detail = useMemo(() => COURSES.find((x) => x.id === param) || COURSES[0], [param]);
  const modeLabel = mode === "one" ? "1:1" : "Nhóm 3–5 học viên";
  const fee = mode === "one" ? active.oneFee : active.groupFee;
  const cleanPhone = String(ZALO_PHONE).replace(/\D/g, "");
  const trialText = route === "trial" ? ` | Học thử: ${trialFormat}, ${trialSlot}` : "";
  const zaloUrl = `https://zalo.me/${cleanPhone}?text=${encodeURIComponent(
    `Xin chào LYLIA CHINESE (莉莉中文), tôi là ${name || "học viên"} (${phone || "SĐT"}), quan tâm ${active.label} (${modeLabel}, ${active.sessions} buổi, ${vnd(fee)})${trialText}.`
  )}`;

  const filteredShifts = useMemo(
    () => (shiftFilter === "all" ? OPEN_SHIFTS : OPEN_SHIFTS.filter((s) => s.state === shiftFilter)),
    [shiftFilter]
  );

  async function onSubmit(e, kind) {
    e.preventDefault();
    setMsg("");
    setBusy(true);
    try {
      if (APPS_SCRIPT_URL) {
        await fetch(APPS_SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind,
            name: name.trim(),
            phone: phone.trim(),
            email: email.trim(),
            note: note.trim(),
            level: active.label,
            mode: modeLabel,
            sessions: active.sessions,
            totalFee: fee,
            trialFormat: kind === "trial" ? trialFormat : "",
            trialSlot: kind === "trial" ? trialSlot : "",
            createdAt: new Date().toISOString(),
          }),
        });
        setMsg(`Đã gửi ${kind === "trial" ? "học thử" : "đăng ký"} ${active.label} (${modeLabel}, ${vnd(fee)}).`);
      } else {
        setMsg("Chưa cấu hình VITE_APPS_SCRIPT_URL. Hãy bấm Zalo bên dưới.");
      }
    } catch {
      setMsg("Gửi tự động lỗi, vui lòng bấm Zalo bên dưới.");
    } finally {
      setBusy(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    const code = loginCode.trim().toUpperCase();
    if (!code) return setLoginErr("Vui lòng nhập mã học viên.");
    setLoginErr("");
    setLoginBusy(true);

    try {
      if (APPS_SCRIPT_URL) {
        const res = await fetch(`${APPS_SCRIPT_URL}?action=verifyCode&code=${encodeURIComponent(code)}`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.valid) {
            const course = ALL.find((x) => x.id === data.courseId) || COURSES[0];
            setAuth({
              name: loginName.trim() || data.student || "Học viên",
              code,
              course,
            });
            go("portal");
            return;
          }
          setLoginErr(data?.message || "Mã không hợp lệ hoặc đã khóa.");
          return;
        }
      }

      const item = STUDENT_CODES.find((x) => x.code === code);
      if (!item || item.status !== "active") {
        setLoginErr("Mã không hợp lệ hoặc đã khóa.");
        return;
      }
      const course = ALL.find((x) => x.id === item.courseId) || COURSES[0];
      setAuth({ name: loginName.trim() || item.student || "Học viên", code, course });
      go("portal");
    } catch {
      const item = STUDENT_CODES.find((x) => x.code === code);
      if (item && item.status === "active") {
        const course = ALL.find((x) => x.id === item.courseId) || COURSES[0];
        setAuth({ name: loginName.trim() || item.student || "Học viên", code, course });
        go("portal");
      } else {
        setLoginErr("Không kiểm tra được mã. Vui lòng thử lại.");
      }
    } finally {
      setLoginBusy(false);
    }
  }

  const card = { background: P.white, border: `1px solid ${P.border}`, borderRadius: 22, padding: 24 };
  const btnMain = { padding: "12px 20px", borderRadius: 14, border: "none", background: P.deep, color: P.white, fontWeight: 600, cursor: "pointer", textDecoration: "none", display: "inline-flex", alignItems: "center", justifyContent: "center" };
  const btnSub = { padding: "12px 20px", borderRadius: 14, border: `1px solid ${P.pink}`, background: P.white, color: P.ink, fontWeight: 600, cursor: "pointer", textDecoration: "none", display: "inline-flex", alignItems: "center", justifyContent: "center" };
  const inp = { padding: 12, borderRadius: 12, border: `1px solid ${P.border}`, background: P.white, color: P.ink };
  const driveFrame = { width: "100%", height: 420, border: `1px solid ${P.border}`, borderRadius: 14, background: P.white, marginTop: 12 };

  return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(180deg, ${P.bg} 0%, ${P.pastel} 45%, ${P.bg} 100%)`, color: P.ink, fontFamily: '"Be Vietnam Pro", sans-serif' }}>
      <header style={{ position: "sticky", top: 0, zIndex: 20, background: "rgba(255,255,255,0.94)", borderBottom: `1px solid ${P.border}` }}>
        <div style={{ maxWidth: 1040, margin: "0 auto", padding: "12px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <button type="button" onClick={() => go("home")} style={{ background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
            <strong style={{ fontFamily: '"Playfair Display", serif', fontSize: 17, color: P.ink }}>LYLIA CHINESE</strong>{" "}
            <span style={{ fontFamily: '"Noto Serif SC", serif', color: P.deep }}>莉莉中文</span>
            <div style={{ fontSize: 10, letterSpacing: 1.6, color: P.soft }}>CHINESE ACADEMY</div>
          </button>
          <nav style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {NAV.map(([r, l]) => (
              <button key={r} type="button" onClick={() => go(r)} style={{ padding: "7px 12px", borderRadius: 999, border: "none", cursor: "pointer", background: route === r ? P.pastel : "transparent", color: route === r ? P.ink : P.soft, fontWeight: route === r ? 600 : 500 }}>{l}</button>
            ))}
            <button type="button" onClick={() => go(auth ? "portal" : "login")} style={{ ...btnSub, padding: "7px 13px", borderRadius: 999, fontSize: 13 }}>{auth ? "Học viên" : "Đăng nhập"}</button>
            <button type="button" onClick={() => setMenuOpen((v) => !v)} style={{ ...btnSub, padding: "7px 11px", borderRadius: 10 }}>☰</button>
          </nav>
        </div>
        {menuOpen && (
          <div style={{ maxWidth: 1040, margin: "0 auto", padding: "0 20px 12px", display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" onClick={() => go("pricing")} style={{ ...btnSub, padding: "6px 12px", fontSize: 13 }}>Bảng học phí</button>
            <button type="button" onClick={() => go("trial")} style={{ ...btnSub, padding: "6px 12px", fontSize: 13 }}>Đăng ký học thử</button>
            <button type="button" onClick={() => go("portal")} style={{ ...btnSub, padding: "6px 12px", fontSize: 13 }}>Khu vực học tập</button>
          </div>
        )}
      </header>

      <main style={{ maxWidth: 1000, margin: "0 auto", padding: "36px 20px 64px", display: "grid", gap: 22 }}>
        {route === "home" && (
          <>
            <section style={{ ...card, textAlign: "center" }}>
              <div style={{ display: "inline-block", padding: "6px 14px", borderRadius: 999, background: P.pastel, fontSize: 13, fontFamily: '"Noto Serif SC", serif' }}>学好中文，遇见更好的自己。</div>
              <h1 style={{ margin: "14px 0 10px", fontFamily: '"Playfair Display", serif', fontSize: "clamp(30px,5vw,46px)" }}>Chinh phục tiếng Trung cùng Lylia</h1>
              <p style={{ maxWidth: 660, margin: "0 auto 20px", color: P.soft, lineHeight: 1.65 }}>Từ những bước đầu tiên đến khả năng sử dụng tiếng Trung tự tin trong học tập, công việc và cuộc sống.</p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <button type="button" onClick={() => go("courses")} style={btnMain}>Khám phá khóa học</button>
                <button type="button" onClick={() => go("trial")} style={btnSub}>Đăng ký học thử</button>
              </div>
            </section>

            <section style={card}>
              <h2 style={{ margin: "0 0 10px" }}>Giới thiệu Lylia Chinese</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 10 }}>
                {["Dạy tiếng Trung từ HSK1 đến HSK4", "Lộ trình học rõ ràng", "Slide & bài giảng thiết kế riêng", "Bài tập & kiểm tra sau giai đoạn", "Hỗ trợ trong & ngoài giờ học", "Online hoặc trực tiếp linh hoạt"].map((t) => (
                  <div key={t} style={{ background: P.bg, border: `1px solid ${P.border}`, borderRadius: 14, padding: 12, fontSize: 14 }}>✦ {t}</div>
                ))}
              </div>
            </section>

            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: 14 }}>
              {COURSES.map((c) => (
                <div key={c.id} style={card}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><strong style={{ color: P.deep, fontSize: 18 }}>{c.label}</strong><span style={{ fontSize: 13, color: P.soft }}>{c.sessions} buổi</span></div>
                  <p style={{ fontSize: 13, color: P.soft }}>{c.sum}</p>
                  <div style={{ fontSize: 13, marginBottom: 12 }}>Nhóm 3–5: <b>{vnd(c.groupFee)}</b><br />1:1: <b>{vnd(c.oneFee)}</b></div>
                  <button type="button" onClick={() => go("course", c.id)} style={{ ...btnSub, width: "100%" }}>Chi tiết {c.label}</button>
                </div>
              ))}
            </section>

            <section style={{ ...card, background: P.bg, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
              <div>
                <strong style={{ color: P.deep, fontSize: 18 }}>{COMBO.label}</strong>
                <div style={{ fontSize: 14 }}>Tổng {COMBO.sessions} buổi ({COMBO.breakdown}) · Nhóm 3–5: <b>{vnd(COMBO.groupFee)}</b> · 1:1: <b>{vnd(COMBO.oneFee)}</b></div>
                <div style={{ fontSize: 13, color: P.deep, fontWeight: 600 }}>Tiết kiệm {vnd(COMBO.saveGroup)} khi đăng ký gói nhóm so với học riêng từng cấp.</div>
              </div>
              <button type="button" onClick={() => { setSelectedId(COMBO.id); go("register-course"); }} style={btnMain}>Đăng ký gói HSK 1–3</button>
            </section>
          </>
        )}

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
            <h1 style={{ margin: "0 0 8px", fontFamily: '"Playfair Display", serif' }}>{detail.label} ({detail.sessions} buổi cố định)</h1>
            <p style={{ color: P.soft }}>{detail.sum}</p>
            <div style={{ marginBottom: 14 }}>Nhóm 3–5: <b>{vnd(detail.groupFee)}</b> · 1:1: <b>{vnd(detail.oneFee)}</b></div>
            <button type="button" onClick={() => { setSelectedId(detail.id); go("register-course"); }} style={btnMain}>Đăng ký {detail.label}</button>
          </section>
        )}

        {route === "pricing" && (
          <>
            <section style={card}>
              <h1 style={{ margin: "0 0 12px", fontFamily: '"Playfair Display", serif' }}>Bảng học phí</h1>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                  <thead><tr style={{ borderBottom: `1px solid ${P.border}`, textAlign: "left" }}><th style={{ padding: 8 }}>Khóa</th><th style={{ padding: 8 }}>Buổi</th><th style={{ padding: 8 }}>Nhóm 3–5</th><th style={{ padding: 8 }}>1:1</th></tr></thead>
                  <tbody>
                    {COURSES.map((c) => <tr key={c.id} style={{ borderBottom: `1px solid ${P.border}` }}><td style={{ padding: 8 }}><b>{c.label}</b></td><td style={{ padding: 8 }}>{c.sessions} buổi</td><td style={{ padding: 8 }}>{vnd(c.groupFee)}</td><td style={{ padding: 8 }}>{vnd(c.oneFee)}</td></tr>)}
                    <tr><td style={{ padding: 8 }}><b>{COMBO.label}</b><div style={{ fontSize: 12, color: P.soft }}>{COMBO.breakdown}</div></td><td style={{ padding: 8 }}><b>{COMBO.sessions} buổi</b></td><td style={{ padding: 8 }}><b>{vnd(COMBO.groupFee)}</b><div style={{ fontSize: 12, color: P.deep }}>Tiết kiệm {vnd(COMBO.saveGroup)}</div></td><td style={{ padding: 8 }}><b>{vnd(COMBO.oneFee)}</b></td></tr>
                  </tbody>
                </table>
              </div>
            </section>
            <section style={card}>
              <h2 style={{ margin: "0 0 12px" }}>Bộ tính học phí (số buổi cố định)</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12 }}>
                <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} style={inp}>
                  {COURSES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                  <option value={COMBO.id}>{COMBO.label}</option>
                </select>
                <select value={mode} onChange={(e) => setMode(e.target.value)} style={inp}>
                  <option value="group">Nhóm 3–5 người</option>
                  <option value="one">1:1</option>
                </select>
                <div style={{ ...inp, background: P.bg, fontWeight: 600 }}>{active.sessions} buổi cố định</div>
              </div>
              <div style={{ marginTop: 14, fontSize: 17 }}>Học phí ({modeLabel}): <b style={{ color: P.deep }}>{vnd(fee)}</b></div>
              {active.id === COMBO.id && <div style={{ fontSize: 13, color: P.soft, marginTop: 4 }}>{COMBO.breakdown} · Tiết kiệm {vnd(COMBO.saveGroup)} (nhóm).</div>}
            </section>
          </>
        )}

        {route === "tutor" && (
          <>
            <section style={card}>
              <h1 style={{ margin: "0 0 8px", fontFamily: '"Playfair Display", serif' }}>Giới thiệu gia sư</h1>
              <p style={{ color: P.soft, lineHeight: 1.7, margin: 0 }}>
                Lylia Chinese đồng hành từ HSK1 đến HSK4 với slide thiết kế riêng, luyện phát âm trực tiếp và kiểm tra sau từng giai đoạn.
              </p>
            </section>

            <section style={{ ...card, background: "linear-gradient(180deg, #FFF7FB 0%, #FCECF4 100%)", border: `1px solid ${P.pink}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
                <div>
                  <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", color: P.deep }}>
                    Cập nhật sĩ số & lịch dạy
                  </span>
                  <h2 style={{ margin: "4px 0 4px", fontFamily: '"Playfair Display", serif', fontSize: 24, color: P.ink }}>
                    Ca học trống
                  </h2>
                  <p style={{ margin: 0, fontSize: 13, color: P.soft }}>
                    Phân biệt rõ ca trống, ca thiếu slot ghép nhóm, ca đã đủ nhóm và ca bận.
                  </p>
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {[
                    ["all", "Tất cả"],
                    ["open", "Còn trống"],
                    ["need_group", "Thiếu slot nhóm"],
                    ["group_full", "Đủ slot nhóm"],
                    ["busy", "Bận"],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setShiftFilter(key)}
                      style={{
                        padding: "6px 12px",
                        borderRadius: 999,
                        border: `1px solid ${shiftFilter === key ? P.deep : P.pink}`,
                        background: shiftFilter === key ? P.deep : P.white,
                        color: shiftFilter === key ? P.white : P.ink,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ overflowX: "auto", borderRadius: 16, border: `1px solid ${P.pink}`, background: P.white }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
                  <thead>
                    <tr style={{ background: "#FADCEB", color: "#7B2B54", textAlign: "left" }}>
                      <th style={{ padding: "11px 12px" }}>Ca học</th>
                      <th style={{ padding: "11px 12px" }}>Lịch</th>
                      <th style={{ padding: "11px 12px" }}>Lớp / Nhóm</th>
                      <th style={{ padding: "11px 12px" }}>Trạng thái</th>
                      <th style={{ padding: "11px 12px" }}>Ghi chú</th>
                      <th style={{ padding: "11px 12px", textAlign: "right" }}>Đăng ký</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredShifts.map((row) => {
                      const meta = SHIFT_META[row.state];
                      return (
                        <tr key={row.slot} style={{ borderTop: `1px solid ${P.border}`, background: row.state === "busy" ? "#FFFBFD" : P.white }}>
                          <td style={{ padding: "12px", fontWeight: 600, color: P.ink }}>
                            {row.slot}
                            <div style={{ fontSize: 12, fontWeight: 400, color: P.soft }}>{row.format}</div>
                          </td>
                          <td style={{ padding: "12px", color: P.ink }}>{row.days}</td>
                          <td style={{ padding: "12px" }}>
                            <div style={{ fontWeight: 600, color: P.ink }}>{row.course}</div>
                            <div style={{ fontSize: 12, color: P.deep }}>{row.groupNote}</div>
                          </td>
                          <td style={{ padding: "12px" }}>
                            <span
                              style={{
                                display: "inline-block",
                                padding: "4px 10px",
                                borderRadius: 999,
                                fontSize: 12,
                                fontWeight: 600,
                                background: meta.bg,
                                color: meta.color,
                                border: `1px solid ${meta.border}`,
                                whiteSpace: "nowrap",
                              }}
                            >
                              {meta.label}
                            </span>
                          </td>
                          <td style={{ padding: "12px", fontSize: 12.5, color: P.soft }}>{row.detail}</td>
                          <td style={{ padding: "12px", textAlign: "right" }}>
                            {meta.canPick ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setTrialSlot(row.slot);
                                  setTrialFormat(row.format.startsWith("Trực tiếp") ? "Trực tiếp (Hòa Lạc / Hà Nội)" : "Online (Google Meet / Zoom)");
                                  if (row.state === "need_group") setMode("group");
                                  go("trial");
                                }}
                                style={{ ...btnMain, padding: "7px 12px", fontSize: 12, borderRadius: 11, whiteSpace: "nowrap" }}
                              >
                                Chọn ca này
                              </button>
                            ) : (
                              <span style={{ fontSize: 12, color: P.soft, fontStyle: "italic" }}>
                                {row.state === "group_full" ? "Đã đủ nhóm" : "Tạm đóng"}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {route === "method" && (
          <section style={card}>
            <h1 style={{ margin: "0 0 8px", fontFamily: '"Playfair Display", serif' }}>Phương pháp học tập</h1>
            <p style={{ color: P.soft, lineHeight: 1.7 }}>Lylia Chinese đồng hành từ HSK1 đến HSK4 với slide thiết kế riêng, luyện phát âm trực tiếp và kiểm tra sau từng giai đoạn.</p>
          </section>
        )}

        {route === "materials" && (
          <>
            <section style={card}>
              <h1 style={{ margin: "0 0 8px", fontFamily: '"Playfair Display", serif' }}>Tài liệu chung HSK 1–4</h1>
              <p style={{ color: P.soft, fontSize: 14, marginTop: 0 }}>Giáo trình và slide tham khảo dành cho mọi người.</p>
              <a href={`https://drive.google.com/drive/folders/${PUBLIC_DRIVE_ID}`} target="_blank" rel="noreferrer" style={{ ...btnSub, padding: "8px 14px", fontSize: 13 }}>
                Mở trực tiếp trên Google Drive
              </a>
              <iframe src={`https://drive.google.com/embeddedfolderview?id=${PUBLIC_DRIVE_ID}#list`} title="Tài liệu chung HSK 1-4" style={driveFrame} />
            </section>

            <section style={card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
                <h2 style={{ margin: 0, fontFamily: '"Playfair Display", serif', fontSize: 22 }}>Nội dung demo xem thử</h2>
                <span style={{ fontSize: 12, padding: "4px 10px", borderRadius: 999, background: P.pastel, color: P.ink, fontWeight: 600 }}>Bấm từng thẻ để đọc nội dung</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
                {DEMO_MATERIALS.map((item) => {
                  const isOpen = openMatId === item.id;
                  return (
                    <div key={item.id} style={{ background: P.bg, border: `1px solid ${isOpen ? P.deep : P.border}`, borderRadius: 16, padding: 14 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
                        <strong style={{ color: P.deep }}>{item.level}</strong>
                        <span style={{ color: P.soft }}>{item.tag}</span>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{item.title}</div>
                      <div style={{ fontSize: 13, color: P.soft, lineHeight: 1.5, marginBottom: 10 }}>{item.desc}</div>
                      <button type="button" onClick={() => setOpenMatId(isOpen ? "" : item.id)} style={{ ...btnSub, padding: "6px 12px", fontSize: 12, width: "100%" }}>
                        {isOpen ? "Thu gọn nội dung" : "Xem nội dung mẫu"}
                      </button>
                    </div>
                  );
                })}
              </div>

              {openMatId && (() => {
                const current = DEMO_MATERIALS.find((x) => x.id === openMatId);
                if (!current) return null;
                return (
                  <div style={{ marginTop: 14, padding: 16, borderRadius: 16, background: "#FFFDFC", border: `1px solid ${P.pink}` }}>
                    <div style={{ fontSize: 12, color: P.deep, fontWeight: 600 }}>{current.level} · {current.tag}</div>
                    <h3 style={{ margin: "4px 0 10px", fontSize: 17 }}>{current.title}</h3>
                    <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 6, fontSize: 14, lineHeight: 1.6 }}>
                      {current.content.map((line) => <li key={line}>{line}</li>)}
                    </ul>
                  </div>
                );
              })()}
            </section>

            <section style={card}>
              <h2 style={{ margin: "0 0 8px", fontFamily: '"Playfair Display", serif', fontSize: 22 }}>Mở khóa tài liệu theo mã lớp</h2>
              <p style={{ color: P.soft, fontSize: 13, marginTop: 0 }}>
                Nhập mã lớp (bản demo: <b>LYLIA-HSK1</b> .. <b>LYLIA-HSK4</b> hoặc <b>LYLIA-HSK13</b>). Tài liệu thật vẫn được bảo vệ bằng quyền email trên Google Drive.
              </p>
              <form onSubmit={(e) => { e.preventDefault(); setUnlocked(ALL.find((x) => x.code === unlockCode.trim().toUpperCase()) || "BAD"); }} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <input value={unlockCode} onChange={(e) => setUnlockCode(e.target.value)} placeholder="Mã: LYLIA-HSK1..HSK4 hoặc LYLIA-HSK13" style={{ ...inp, flex: 1, minWidth: 220 }} />
                <button type="submit" style={btnMain}>Mở khóa</button>
              </form>
              {unlocked === "BAD" && <p style={{ color: "#A62626" }}>Mã không hợp lệ.</p>}
              {unlocked && unlocked !== "BAD" && (
                <div style={{ marginTop: 12, padding: 12, borderRadius: 12, background: P.bg, border: `1px solid ${P.border}` }}>
                  <b>{unlocked.label}</b>: {unlocked.docs}
                  <div style={{ fontSize: 12, color: P.soft, marginTop: 4 }}>
                    Lưu ý: File tải xuống & video riêng được cấp quyền theo Gmail đã đăng ký để hạn chế chia sẻ ngoài lớp.
                  </div>
                </div>
              )}
            </section>
          </>
        )}

        {(route === "trial" || route === "register-course") && (
          <section style={card}>
            <h1 style={{ margin: "0 0 6px", fontFamily: '"Playfair Display", serif' }}>
              {route === "trial" ? "Đăng ký học thử" : "Đăng ký khóa học"}
            </h1>
            <p style={{ color: P.soft, marginTop: 0 }}>
              <b>{active.label}</b> · {modeLabel} · {active.sessions} buổi · <b style={{ color: P.deep }}>{vnd(fee)}</b>
              {route === "trial" && <> · {trialFormat} · {trialSlot}</>}
            </p>
            <form onSubmit={(e) => onSubmit(e, route === "trial" ? "trial" : "course")} style={{ display: "grid", gap: 12 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12 }}>
                <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} style={inp}>
                  {ALL.map((c) => <option key={c.id} value={c.id}>{c.label} ({c.sessions} buổi)</option>)}
                </select>
                <select value={mode} onChange={(e) => setMode(e.target.value)} style={inp}>
                  <option value="group">Nhóm 3–5 người</option>
                  <option value="one">1:1</option>
                </select>
              </div>
              {route === "trial" && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12 }}>
                  <select value={trialFormat} onChange={(e) => setTrialFormat(e.target.value)} style={inp}>
                    <option value="Online (Google Meet / Zoom)">Hình thức học thử: Online</option>
                    <option value="Trực tiếp (Hòa Lạc / Hà Nội)">Hình thức học thử: Trực tiếp</option>
                  </select>
                  <select value={trialSlot} onChange={(e) => setTrialSlot(e.target.value)} style={inp}>
                    {TRIAL_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>Khung giờ: {slot}</option>
                    ))}
                  </select>
                </div>
              )}
              <input required placeholder="Họ và tên" value={name} onChange={(e) => setName(e.target.value)} style={inp} />
              <input required type="tel" placeholder="Số điện thoại / Zalo" value={phone} onChange={(e) => setPhone(e.target.value)} style={inp} />
              <input type="email" placeholder="Email (tùy chọn)" value={email} onChange={(e) => setEmail(e.target.value)} style={inp} />
              <input placeholder="Ghi chú lịch học / mục tiêu (vd: mất gốc, muốn thi HSK 3)" value={note} onChange={(e) => setNote(e.target.value)} style={inp} />
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button type="submit" disabled={busy} style={btnMain}>
                  {busy ? "Đang gửi..." : route === "trial" ? "Gửi đăng ký học thử" : "Gửi đăng ký"}
                </button>
                <a href={zaloUrl} target="_blank" rel="noreferrer" style={btnSub}>Mở Zalo ({ZALO_PHONE})</a>
              </div>
            </form>
            {msg && <p style={{ color: P.deep, marginTop: 12 }}>{msg}</p>}
          </section>
        )}

        {route === "login" && (
          <section style={{ ...card, maxWidth: 520 }}>
            <h1 style={{ margin: "0 0 10px", fontFamily: '"Playfair Display", serif' }}>Đăng nhập học viên</h1>
            <form onSubmit={handleLogin} style={{ display: "grid", gap: 12 }}>
              <input placeholder="Họ và tên" value={loginName} onChange={(e) => setLoginName(e.target.value)} style={inp} />
              <input required placeholder="Mã học viên (vd: LYLIA-HSK1-N01)" value={loginCode} onChange={(e) => setLoginCode(e.target.value)} style={inp} />
              <button type="submit" disabled={loginBusy} style={btnMain}>
                {loginBusy ? "Đang kiểm tra..." : "Vào khu vực học tập"}
              </button>
            </form>
            {loginErr && <p style={{ color: "#A62626" }}>{loginErr}</p>}
          </section>
        )}

        {route === "portal" && (
          <section style={card}>
            <h1 style={{ margin: "0 0 8px", fontFamily: '"Playfair Display", serif' }}>Khu vực học tập riêng của học viên</h1>
            {auth ? (
              <div>
                <div style={{ marginBottom: 14 }}>
                  Xin chào <b>{auth.name}</b> — {auth.course.label} ({auth.course.sessions} buổi) · Mã <b>{auth.code}</b> · Zalo {ZALO_PHONE}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: 10, marginBottom: 14 }}>
                  {DEMO_PORTAL_ITEMS.map((item) => {
                    const isOpen = openPortalId === item.id;
                    return (
                      <div key={item.id} style={{ background: P.bg, border: `1px solid ${isOpen ? P.deep : P.border}`, borderRadius: 14, padding: 12 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                          <strong style={{ color: P.deep }}>{item.week}</strong>
                          <span style={{ color: P.soft }}>{item.status}</span>
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{item.type}</div>
                        <div style={{ fontSize: 12, color: P.soft, marginTop: 2, marginBottom: 8 }}>{item.title}</div>
                        <button type="button" onClick={() => setOpenPortalId(isOpen ? "" : item.id)} style={{ ...btnSub, padding: "5px 10px", fontSize: 12, width: "100%" }}>
                          {isOpen ? "Đang mở" : "Mở bài học"}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {openPortalId && (() => {
                  const current = DEMO_PORTAL_ITEMS.find((x) => x.id === openPortalId);
                  if (!current) return null;
                  const ansVisible = !!showAnswers[current.id];
                  return (
                    <div style={{ padding: 16, borderRadius: 16, background: "#FFFDFC", border: `1px solid ${P.pink}`, marginBottom: 16 }}>
                      <div style={{ fontSize: 12, color: P.deep, fontWeight: 600 }}>{current.week} · {current.type}</div>
                      <h3 style={{ margin: "4px 0 6px", fontSize: 16 }}>{current.title}</h3>
                      <p style={{ margin: "0 0 8px", fontSize: 14, color: P.soft }}>{current.summary}</p>
                      <div style={{ fontSize: 14, padding: 10, borderRadius: 10, background: P.bg, marginBottom: 10 }}>
                        <b>Bài tập mẫu:</b> {current.exercise}
                      </div>
                      <button type="button" onClick={() => setShowAnswers((prev) => ({ ...prev, [current.id]: !prev[current.id] }))} style={{ ...btnSub, padding: "6px 12px", fontSize: 12 }}>
                        {ansVisible ? "Ẩn đáp án" : "Xem đáp án / gợi ý"}
                      </button>
                      {ansVisible && <div style={{ marginTop: 8, fontSize: 13, color: P.ink }}>{current.answer}</div>}
                    </div>
                  );
                })()}

                <p style={{ color: P.soft, fontSize: 14, marginTop: 0 }}>
                  Video giảng bài, đề kiểm tra và file ôn tập (cần đăng nhập đúng email được cấp quyền trên Google Drive).
                </p>
                <div style={{ fontSize: 12, color: P.deep, background: P.pastel, padding: "8px 12px", borderRadius: 10, marginBottom: 12 }}>
                  Nội dung thuộc bản quyền Lylia Chinese · Vui lòng không chia sẻ link hoặc phát tán ra ngoài lớp.
                </div>
                <a href={`https://drive.google.com/drive/folders/${PRIVATE_DRIVE_ID}`} target="_blank" rel="noreferrer" style={{ ...btnSub, padding: "8px 14px", fontSize: 13 }}>
                  Mở trực tiếp trên Google Drive
                </a>
                <iframe src={`https://drive.google.com/embeddedfolderview?id=${PRIVATE_DRIVE_ID}#list`} title="Khu vực học viên Lylia Chinese" style={driveFrame} />
              </div>
            ) : (
              <button type="button" onClick={() => go("login")} style={btnMain}>Đăng nhập học viên</button>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
