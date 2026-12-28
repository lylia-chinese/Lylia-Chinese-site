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
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [auth, setAuth] = useState(null);
  const [loginName, setLoginName] = useState("");
  const [loginCode, setLoginCode] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [unlockCode, setUnlockCode] = useState("");
  const [unlocked, setUnlocked] = useState(null);
  const [openMatId, setOpenMatId] = useState("m1");
  const [openPortalId, setOpenPortalId] = useState("p1");
  const [showAnswers, setShowAnswers] = useState({});

  useEffect(() => {
    const onHash = () => { setNav(readHash()); setMenuOpen(false); };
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
  const zaloUrl = `https://zalo.me/${cleanPhone}?text=${encodeURIComponent(
    `Xin chào LYLIA CHINESE (莉莉中文), tôi là ${name \vert{}\vert{} "học viên"} (${phone || "SĐT"}), quan tâm ${active.label} (${modeLabel}, ${active.sessions} buổi, ${vnd(fee)}).`
  )}`;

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
            kind, name: name.trim(), phone: phone.trim(), email: email.trim(), note: note.trim(),
            level: active.label, mode: modeLabel, sessions: active.sessions, totalFee: fee,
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

        {(route === "tutor" || route === "method") && (
          <section style={card}>
            <h1 style={{ margin: "0 0 8px", fontFamily: '"Playfair Display", serif' }}>{route === "tutor" ? "Giới thiệu gia sư" : "Phương pháp học tập"}</h1>
            <p style={{ color: P.soft, lineHeight: 1.7 }}>Lylia Chinese đồng hành từ HSK1 đến HSK4 với slide thiết kế riêng, luyện phát âm trực tiếp và kiểm tra sau từng giai đoạn.</p>
