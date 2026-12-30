import React, { useEffect, useMemo, useState } from "react";

const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || "";
const ZALO_PHONE = import.meta.env.VITE_ZALO_PHONE || "0395194601";
const ADMIN_API_URL = import.meta.env.VITE_ADMIN_API_URL || "/api";
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://sbuiezdkmvayorxyekij.supabase.co";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

const PUBLIC_DRIVE_ID = "1drTxPwAK7W7prJA7upX5Q4VEP2eC-iyc";
const PRIVATE_DRIVE_ID = "1Fh3ESfeYyTgVRaEki51w13db4R2Q22Q5";
const NOTION_PUBLIC_URL =
  import.meta.env.VITE_NOTION_PUBLIC_URL ||
  "https://royal-holiday-2eb.notion.site/ebd//08452433d44682588c7881ea4e71ae00";
const NOTION_STUDENT_URL =
  import.meta.env.VITE_NOTION_STUDENT_URL ||
  "https://royal-holiday-2eb.notion.site/ebd//c9252433d44682d6b8a001e5b06e215f";

const P = {
  pastel: "#F5DCE8",
  pink: "#EABBD2",
  deep: "#C77F9F",
  plum: "#5B4A57",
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
  waitBg: "#EAF4FB",
  waitText: "#3C6E91",
};

const COURSE_PASTEL_STYLES = {
  HSK1: { label: "HSK1", bg: "#FFF0F6", border: "#F4C8DC", badgeBg: "#FCE0EC", text: "#A64B75" },
  HSK2: { label: "HSK2", bg: "#EEF7FC", border: "#C7E2F2", badgeBg: "#DCEEF9", text: "#3A6F91" },
  HSK3: { label: "HSK3", bg: "#F4EEFF", border: "#DBD0F7", badgeBg: "#E7DEFC", text: "#674EA7" },
  HSK4: { label: "HSK4", bg: "#FFF5E6", border: "#F5D8AE", badgeBg: "#FDE8C8", text: "#9A5B13" },
  "Toán 8": { label: "Toán 8", bg: "#ECF9F2", border: "#C3E8D4", badgeBg: "#D7F2E3", text: "#2F7A57" },
  "Toán 11": { label: "Toán 11", bg: "#FFF9E6", border: "#F2E2A6", badgeBg: "#FDF1C4", text: "#8A6A14" },
};

const getCoursePastel = (level) => {
  const normalized = String(level || "").trim();
  const compact = normalized.replace(/\s+/g, "").toUpperCase();
  if (compact === "HSK1") return COURSE_PASTEL_STYLES.HSK1;
  if (compact === "HSK2") return COURSE_PASTEL_STYLES.HSK2;
  if (compact === "HSK3") return COURSE_PASTEL_STYLES.HSK3;
  if (compact === "HSK4") return COURSE_PASTEL_STYLES.HSK4;
  return (
    COURSE_PASTEL_STYLES[normalized] || {
      label: normalized || "Khác",
      bg: "#FFF4F8",
      border: P.pink,
      badgeBg: P.pastel,
      text: P.availText,
    }
  );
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
  { id: "hsk1", label: "HSK 1", edition: "Phiên bản 3.0 · 15 buổi", sessions: 15, groupFee: 1800000, oneFee: 2450000, code: "LYLIA-HSK1", sum: "Pinyin, thanh điệu & mẫu câu nền tảng" },
  { id: "hsk2", label: "HSK 2", edition: "Phiên bản 3.0 · 20 buổi", sessions: 20, groupFee: 2300000, oneFee: 3100000, code: "LYLIA-HSK2", sum: "Mở rộng mẫu câu đời sống & phản xạ" },
  { id: "hsk3", label: "HSK 3", edition: "Phiên bản 3.0 · 35 buổi", sessions: 35, groupFee: 3500000, oneFee: 4750000, code: "LYLIA-HSK3", sum: "Tường thuật, học tập & viết đoạn cơ bản" },
  { id: "hsk4", label: "HSK 4", edition: "Phiên bản 3.0 · Cập nhật sau", sessions: 45, groupFee: 4500000, oneFee: 6100000, code: "LYLIA-HSK4", sum: "Lập luận, đọc hiểu sâu & bứt tốc" },
];

const SAMPLE_WORDS = [
  { hanzi: "你好", pinyin: "nǐ hǎo", meaning: "Xin chào" },
  { hanzi: "谢谢", pinyin: "xièxie", meaning: "Cảm ơn" },
  { hanzi: "学习", pinyin: "xuéxí", meaning: "Học tập" },
  { hanzi: "朋友", pinyin: "péngyou", meaning: "Bạn bè" },
];

const INITIAL_DECKS = [
  { id: "deck-hsk1", title: "HSK 1 · Nền tảng", level: "HSK 1" },
  { id: "deck-hsk2", title: "HSK 2 · Đời sống", level: "HSK 2" },
  { id: "deck-hsk3", title: "HSK 3 · Kể chuyện", level: "HSK 3" },
  { id: "deck-hsk4", title: "HSK 4 · Nâng cao", level: "HSK 4" },
];

const INITIAL_FLASHCARDS = [
  { id: "fc-1", deckId: "deck-hsk1", hanzi: "你好", pinyin: "nǐ hǎo", meaning: "Xin chào", level: "HSK 1", example: "你好，请问你是丽莉老师吗？", learned: false },
  { id: "fc-2", deckId: "deck-hsk1", hanzi: "谢谢", pinyin: "xièxie", meaning: "Cảm ơn", level: "HSK 1", example: "谢谢你的帮助！", learned: false },
  { id: "fc-3", deckId: "deck-hsk2", hanzi: "准备", pinyin: "zhǔnbèi", meaning: "Chuẩn bị", level: "HSK 2", example: "我准备明天去考试。", learned: false },
  { id: "fc-4", deckId: "deck-hsk3", hanzi: "坚持", pinyin: "jiānchí", meaning: "Kiên trì", level: "HSK 3", example: "每天背单词，贵在坚持。", learned: false },
  { id: "fc-5", deckId: "deck-hsk4", hanzi: "体会", pinyin: "tǐhuì", meaning: "Trải nghiệm / thấu hiểu", level: "HSK 4", example: "出国后我更能体会这句话。", learned: false },
];

const HSK_HUBS = [
  {
    level: "HSK 1",
    title: "Sơ cấp nền tảng",
    slideNote: "Slide thanh điệu, nét cơ bản & mẫu câu chào hỏi",
    exerciseNote: "Bài tập ghép Pinyin, nghe chọn hình & điền từ",
    examNote: "Đề luyện 15–20 phút theo format HSK 1",
  },
  {
    level: "HSK 2",
    title: "Giao tiếp đời sống",
    slideNote: "Slide phó từ chỉ mức độ, câu hỏi đuôi & mua sắm",
    exerciseNote: "Bài tập nối câu, đọc đoạn ngắn & chữa lỗi sai",
    examNote: "Đề mô phỏng HSK 2 có bấm giờ",
  },
  {
    level: "HSK 3",
    title: "Kể chuyện & học tập",
    slideNote: "Slide bổ ngữ kết quả, câu bị động nhẹ & liên từ",
    exerciseNote: "Bài tập sắp xếp câu, tóm tắt ý & luyện viết",
    examNote: "Bộ đề tổng hợp nghe – đọc – viết HSK 3",
  },
  {
    level: "HSK 4",
    title: "Lập luận & bứt tốc",
    slideNote: "Slide thành ngữ hay dùng, cấu trúc nâng cao & từ đồng nghĩa",
    exerciseNote: "Bài tập đọc hiểu dài, viết đoạn & phản xạ nói",
    examNote: "Đề thi thử chuẩn hóa HSK 4",
  },
];

const COMBO = {
  id: "combo-hsk1-3",
  label: "Gói liên cấp HSK1–HSK3",
  sessions: 70,
  breakdown: "70 buổi · giá ưu đãi",
  groupFee: 6500000,
  oneFee: 8200000,
  saveGroup: 1100000,
  code: "LYLIA-HSK13",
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
const DEFAULT_SESSIONS_BY_LEVEL = { HSK1: 15, HSK2: 20, HSK3: 35, HSK4: 45 };
const TRIAL_QUOTA = 5;
const PLANNER_STORAGE_KEY = "lylia_year_planner_v1";
const TRIAL_STORAGE_KEY = "lylia_trial_waitlist_v1";
const TUITION_STORAGE_KEY = "lylia_tuition_ledger_v2";
const ACCESS_EMAILS_STORAGE_KEY = "lylia_student_email_access_v2";
const FLASHCARDS_STORAGE_KEY = "lylia_flashcards_v2";
const DECKS_STORAGE_KEY = "lylia_flashcard_decks_v1";

const SUBJECT_OPTIONS = ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "Toán 8", "Toán 11"];

const INITIAL_TUITION_RECORDS = [
  {
    id: "HV-01",
    studentName: "Nguyễn Minh Anh",
    phone: "0912345678",
    subject: "HSK 3",
    planType: "two_installments",
    totalFee: 3500000,
    paidAmount: 1750000,
    sessionsDone: 14,
    sessionsTotal: 35,
    sessionsPerWeek: 2,
    feePerSession: 0,
    cycleLabel: "Đợt 1/2 (chờ buổi 15)",
    note: "Đóng 50% trước học, còn 1.75M đóng ở buổi 15",
    updatedAt: "29/12/2026",
  },
  {
    id: "HV-02",
    studentName: "Trần Gia Huy",
    phone: "0987654321",
    subject: "Toán 8",
    planType: "monthly",
    totalFee: 960000,
    paidAmount: 0,
    sessionsDone: 2,
    sessionsTotal: 8,
    sessionsPerWeek: 2,
    feePerSession: 120000,
    cycleLabel: "Tháng 12/2026 (Chưa thanh toán)",
    note: "Cập nhật dần theo từng buổi (+120k/buổi)",
    updatedAt: "29/12/2026",
  },
  {
    id: "HV-03",
    studentName: "Lê Phương Thảo",
    phone: "0905112233",
    subject: "Toán 11",
    planType: "lump_sum",
    totalFee: 2400000,
    paidAmount: 2400000,
    sessionsDone: 6,
    sessionsTotal: 12,
    sessionsPerWeek: 2,
    feePerSession: 0,
    cycleLabel: "Đã đủ 100%",
    note: "Đóng 1 cục",
    updatedAt: "15/12/2026",
  },
];

const NAV = [
  ["home", "Trang chủ"],
  ["courses", "Khóa học"],
  ["schedule", "Lịch học"],
  ["materials", "Tài liệu"],
  ["tutor", "Giới thiệu"],
  ["register-course", "Đăng ký học"],
];

const vnd = (n) => `${Number(n || 0).toLocaleString("vi-VN")} VNĐ`;
const feeShort = (n) => `${Number(n || 0).toLocaleString("vi-VN")}đ`;
const readHash = () => {
  const [route = "home", param = ""] = window.location.hash.replace(/^#\/?/, "").split("/");
  return { route: route || "home", param };
};

function getISOWeekNumber(dateObj) {
  const d = new Date(Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

function getMondayOfWeek(year, week) {
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Day = jan4.getUTCDay() || 7;
  const monday = new Date(jan4);
  monday.setUTCDate(jan4.getUTCDate() - (jan4Day - 1) + (week - 1) * 7);
  return new Date(monday.getUTCFullYear(), monday.getUTCMonth(), monday.getDate());
}

function formatShortDate(d) {
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default function App() {
  const [{ route, param }, setNav] = useState(readHash);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== "undefined" ? window.innerWidth < 720 : false));

  const [scheduleByDay, setScheduleByDay] = useState(createInitialSchedule);
  const [activeDay, setActiveDay] = useState(1);
  const [selectedShift, setSelectedShift] = useState(null);
  const [shiftCourse, setShiftCourse] = useState("HSK1");
  const [shiftFormat, setShiftFormat] = useState("Online");
  const [shiftClassType, setShiftClassType] = useState("group");
  const [backupShiftIds, setBackupShiftIds] = useState([]);
  const [shiftName, setShiftName] = useState("");
  const [shiftPhone, setShiftPhone] = useState("");
  const [shiftNote, setShiftNote] = useState("");
  const [shiftNotice, setShiftNotice] = useState("");
  const [submittingShift, setSubmittingShift] = useState(false);
  const [lastAdminShiftChange, setLastAdminShiftChange] = useState(null);

  const [waitlist, setWaitlist] = useState([]);
  const [trialWaitlist, setTrialWaitlist] = useState(() => {
    try {
      const raw = localStorage.getItem(TRIAL_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [adminToken, setAdminToken] = useState(() => sessionStorage.getItem("lylia_admin_token") || "");
  const [adminEmailLogged, setAdminEmailLogged] = useState(() => sessionStorage.getItem("lylia_admin_email") || "");
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminEmailInput, setAdminEmailInput] = useState("");
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [adminLoginErr, setAdminLoginErr] = useState("");
  const [adminLoggingIn, setAdminLoggingIn] = useState(false);
  const [adminEditMode, setAdminEditMode] = useState(false);
  const [savingShiftId, setSavingShiftId] = useState("");
  const [avatarOk, setAvatarOk] = useState(true);

  const isVerifiedAdmin = Boolean(adminToken);

  // Bộ Flashcard & Thẻ (tạo ngay trên web, cấp cho học viên theo email)
  const [decks, setDecks] = useState(() => {
    try {
      const raw = localStorage.getItem(DECKS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_DECKS;
    } catch {
      return INITIAL_DECKS;
    }
  });
  const [flashcards, setFlashcards] = useState(() => {
    try {
      const raw = localStorage.getItem(FLASHCARDS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_FLASHCARDS;
    } catch {
      return INITIAL_FLASHCARDS;
    }
  });

  // Cấp quyền học viên theo email (kiểu Notion, có gắn bộ Flashcard)
  const [allowedEmails, setAllowedEmails] = useState(() => {
    try {
      const raw = localStorage.getItem(ACCESS_EMAILS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed)
        ? parsed
        : [{ email: "hocvien.demo@gmail.com", courseId: "hsk1", deckId: "deck-hsk1", addedAt: "30/12/2026" }];
    } catch {
      return [{ email: "hocvien.demo@gmail.com", courseId: "hsk1", deckId: "deck-hsk1", addedAt: "30/12/2026" }];
    }
  });
  const [grantEmailInput, setGrantEmailInput] = useState("");
  const [grantCourseId, setGrantCourseId] = useState("hsk1");
  const [grantDeckId, setGrantDeckId] = useState("deck-hsk1");
  const [grantNotice, setGrantNotice] = useState("");
  const [studentCheckEmail, setStudentCheckEmail] = useState("");
  const [studentCheckStatus, setStudentCheckStatus] = useState(null);

  // State UI Flashcard
  const [fcDeckFilter, setFcDeckFilter] = useState("ALL");
  const [fcIndex, setFcIndex] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);
  const [newDeckTitle, setNewDeckTitle] = useState("");
  const [newDeckLevel, setNewDeckLevel] = useState("HSK 1");
  const [fcTargetDeckId, setFcTargetDeckId] = useState("deck-hsk1");
  const [fcHanzi, setFcHanzi] = useState("");
  const [fcPinyin, setFcPinyin] = useState("");
  const [fcMeaning, setFcMeaning] = useState("");
  const [fcExample, setFcExample] = useState("");
  const [fcNotice, setFcNotice] = useState("");

  const nowDate = useMemo(() => new Date(), []);
  const [plannerYear, setPlannerYear] = useState(() => nowDate.getFullYear());
  const [plannerWeek, setPlannerWeek] = useState(() => Math.min(52, Math.max(1, getISOWeekNumber(nowDate))));
  const [plannerNotes, setPlannerNotes] = useState(() => {
    try {
      const raw = localStorage.getItem(PLANNER_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  });
  const [editingCellKey, setEditingCellKey] = useState("");
  const [draftStudents, setDraftStudents] = useState("");
  const [draftLevel, setDraftLevel] = useState("HSK1");
  const [draftStatus, setDraftStatus] = useState("Đang học");
  const [draftMemo, setDraftMemo] = useState("");
  const [plannerSavedNotice, setPlannerSavedNotice] = useState("");

  const [tuitionRecords, setTuitionRecords] = useState(() => {
    try {
      const raw = localStorage.getItem(TUITION_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_TUITION_RECORDS;
    } catch {
      return INITIAL_TUITION_RECORDS;
    }
  });
  const [tuitionSubjectFilter, setTuitionSubjectFilter] = useState("ALL");
  const [tuitionStatusFilter, setTuitionStatusFilter] = useState("ALL");
  const [tuitionSearch, setTuitionSearch] = useState("");
  const [tuitionNotice, setTuitionNotice] = useState("");
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentPhone, setNewStudentPhone] = useState("");
  const [newStudentSubject, setNewStudentSubject] = useState("HSK 1");
  const [newStudentPlan, setNewStudentPlan] = useState("two_installments");
  const [newStudentTotalFee, setNewStudentTotalFee] = useState("3500000");
  const [newStudentPaidFee, setNewStudentPaidFee] = useState("1750000");
  const [newStudentSessionsTotal, setNewStudentSessionsTotal] = useState("35");
  const [newStudentSessionsPerWeek, setNewStudentSessionsPerWeek] = useState("2");
  const [newStudentFeePerSession, setNewStudentFeePerSession] = useState("120000");
  const [newStudentCycleLabel, setNewStudentCycleLabel] = useState("Đợt 1/2 (trước học)");
  const [newStudentNote, setNewStudentNote] = useState("");

  const [selectedHubLevel, setSelectedHubLevel] = useState("HSK 1");

  const [selectedId, setSelectedId] = useState("hsk1");
  const [mode, setMode] = useState("group");
  const [selectedCourseShiftIds, setSelectedCourseShiftIds] = useState([]);
  const [courseShiftHistory, setCourseShiftHistory] = useState([]);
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
    try { localStorage.setItem(PLANNER_STORAGE_KEY, JSON.stringify(plannerNotes)); } catch {}
  }, [plannerNotes]);

  useEffect(() => {
    try { localStorage.setItem(TRIAL_STORAGE_KEY, JSON.stringify(trialWaitlist)); } catch {}
  }, [trialWaitlist]);

  useEffect(() => {
    try { localStorage.setItem(TUITION_STORAGE_KEY, JSON.stringify(tuitionRecords)); } catch {}
  }, [tuitionRecords]);

  useEffect(() => {
    try { localStorage.setItem(ACCESS_EMAILS_STORAGE_KEY, JSON.stringify(allowedEmails)); } catch {}
  }, [allowedEmails]);

  useEffect(() => {
    try { localStorage.setItem(DECKS_STORAGE_KEY, JSON.stringify(decks)); } catch {}
  }, [decks]);

  useEffect(() => {
    try { localStorage.setItem(FLASHCARDS_STORAGE_KEY, JSON.stringify(flashcards)); } catch {}
  }, [flashcards]);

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

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${ADMIN_API_URL}/shifts`, { cache: "no-store" });
        if (!res.ok) return;
        const payload = await res.json();
        const rows = Array.isArray(payload) ? payload : payload?.shifts;
        if (cancelled || !Array.isArray(rows) || rows.length === 0) return;
        setScheduleByDay((prev) => {
          const next = { ...prev };
          for (const row of rows) {
            const d = Number(row.day_of_week);
            if (!next[d]) continue;
            const normStart = String(row.start_time || "").slice(0, 5);
            next[d] = next[d].map((s) =>
              s.id === row.id || (s.name === row.shift_name && s.start === normStart)
                ? { ...s, id: row.id || s.id, status: row.status === "available" ? "available" : "booked", hasDayOverride: true }
                : s
            );
          }
          return next;
        });
      } catch {}
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${ADMIN_API_URL}/waitlist`, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data?.waitlist)) setWaitlist(data.waitlist);
      } catch {}
    })();
    return () => { cancelled = true; };
  }, []);

  const go = (r, p = "") => {
    window.location.hash = p ? `#/${r}/${p}` : `#/${r}`;
    setNav({ route: r, param: p });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToHomePricing = () => {
    if (route !== "home") {
      go("home");
      setTimeout(() => {
        document.getElementById("home-pricing")?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } else {
      document.getElementById("home-pricing")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const dayShifts = scheduleByDay[activeDay] || [];
  const hasAnyDayOverride = dayShifts.some((s) => s.hasDayOverride);
  const active = useMemo(() => ALL.find((x) => x.id === selectedId) || COURSES[0], [selectedId]);
  const detail = useMemo(() => COURSES.find((x) => x.id === param) || COURSES[0], [param]);
  const modeLabel = mode === "one" ? "1:1" : "Nhóm 3–5 người";
  const fee = mode === "one" ? active.oneFee : active.groupFee;

  const filteredFlashcards = useMemo(() => {
    if (fcDeckFilter === "ALL") return flashcards;
    return flashcards.filter((f) => f.deckId === fcDeckFilter);
  }, [flashcards, fcDeckFilter]);

  const currentCard = filteredFlashcards[fcIndex % Math.max(1, filteredFlashcards.length)] || null;
  const learnedCount = flashcards.filter((f) => f.learned).length;

  function speakChinese(text) {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "zh-CN";
    utter.rate = 0.9;
    window.speechSynthesis.speak(utter);
  }

  function handleCreateDeck(e) {
    e.preventDefault();
    if (!newDeckTitle.trim()) return;
    const newDeck = {
      id: `deck-${Date.now().toString().slice(-6)}`,
      title: newDeckTitle.trim(),
      level: newDeckLevel,
    };
    setDecks((prev) => [newDeck, ...prev]);
    setFcTargetDeckId(newDeck.id);
    setGrantDeckId(newDeck.id);
    setFcDeckFilter(newDeck.id);
    setNewDeckTitle("");
    setFcIndex(0);
    setFcFlipped(false);
    setFcNotice(`Đã tạo bộ Flashcard "${newDeck.title}". Giờ bạn có thể thêm thẻ hoặc cấp quyền cho học viên.`);
  }

  function handleAddFlashcard(e) {
    e.preventDefault();
    if (!fcHanzi.trim() || !fcMeaning.trim()) return;
    const targetDeck = decks.find((d) => d.id === fcTargetDeckId) || decks[0];
    const item = {
      id: `fc-${Date.now().toString().slice(-6)}`,
      deckId: targetDeck?.id || "deck-hsk1",
      hanzi: fcHanzi.trim(),
      pinyin: fcPinyin.trim(),
      meaning: fcMeaning.trim(),
      level: targetDeck?.level || "HSK 1",
      example: fcExample.trim(),
      learned: false,
    };
    setFlashcards((prev) => [item, ...prev]);
    setFcDeckFilter(item.deckId);
    setFcHanzi("");
    setFcPinyin("");
    setFcMeaning("");
    setFcExample("");
    setFcIndex(0);
    setFcFlipped(false);
    setFcNotice(`Đã thêm thẻ "${item.hanzi}" vào bộ "${targetDeck?.title || "HSK 1"}".`);
  }

  function handleToggleLearned(id) {
    setFlashcards((prev) => prev.map((f) => (f.id === id ? { ...f, learned: !f.learned } : f)));
  }

  function handleDeleteFlashcard(id) {
    setFlashcards((prev) => prev.filter((f) => f.id !== id));
    setFcIndex(0);
    setFcFlipped(false);
    setFcNotice("Đã xóa thẻ.");
  }

  function handleShuffleFlashcards() {
    setFlashcards((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
    setFcIndex(0);
    setFcFlipped(false);
    setFcNotice("Đã trộn thứ tự bộ thẻ.");
  }

  function handleGrantEmailAccess(e) {
    e.preventDefault();
    if (!isVerifiedAdmin) {
      setShowAdminLogin(true);
      return;
    }
    const normalized = grantEmailInput.trim().toLowerCase();
    if (!normalized) return;
    setAllowedEmails((prev) => {
      const exists = prev.some((x) => x.email === normalized);
      const entry = {
        email: normalized,
        courseId: grantCourseId,
        deckId: grantDeckId,
        addedAt: new Date().toLocaleDateString("vi-VN"),
      };
      if (exists) return prev.map((x) => (x.email === normalized ? entry : x));
      return [entry, ...prev];
    });
    setGrantEmailInput("");
    const deckTitle = decks.find((d) => d.id === grantDeckId)?.title || "Tất cả";
    setGrantNotice(`Đã cấp quyền cho ${normalized} · Bộ Flashcard: ${deckTitle}.`);
  }

  function handleRevokeEmailAccess(emailToRemove) {
    if (!isVerifiedAdmin) return;
    setAllowedEmails((prev) => prev.filter((x) => x.email !== emailToRemove));
    setGrantNotice(`Đã thu hồi quyền của ${emailToRemove}.`);
  }

  function handleCheckStudentEmail(e) {
    e.preventDefault();
    const normalized = studentCheckEmail.trim().toLowerCase();
    const hit = allowedEmails.find((x) => x.email === normalized);
    if (!hit) {
      setStudentCheckStatus({ ok: false, email: normalized, message: "Email này chưa được cấp quyền. Bạn hãy liên hệ Lylia hoặc đăng ký khóa học." });
      return;
    }
    const course = ALL.find((c) => c.id === hit.courseId) || COURSES[0];
    const deck = decks.find((d) => d.id === hit.deckId) || null;
    setAuth({ code: `EMAIL:${hit.email}`, course, deckId: hit.deckId || "ALL" });
    if (hit.deckId) setFcDeckFilter(hit.deckId);
    setStudentCheckStatus({
      ok: true,
      email: hit.email,
      course,
      message: `Đã mở quyền cho ${hit.email} (${course.label}${deck ? ` · ${deck.title}` : ""}).`,
    });
  }

  const waitlistByShift = useMemo(() => {
    const map = {};
    for (const item of waitlist) {
      if (item.status && item.status !== "waiting") continue;
      if (!map[item.shift_id]) map[item.shift_id] = [];
      map[item.shift_id].push(item);
    }
    return map;
  }, [waitlist]);

  const trialByShift = useMemo(() => {
    const map = {};
    for (const item of trialWaitlist) {
      if (item.status === "scheduled") continue;
      if (!map[item.shift_id]) map[item.shift_id] = [];
      map[item.shift_id].push(item);
    }
    return map;
  }, [trialWaitlist]);

  const weekDates = useMemo(() => {
    const monday = getMondayOfWeek(plannerYear, plannerWeek);
    return DAYS.map((d, idx) => {
      const dt = new Date(monday);
      dt.setDate(monday.getDate() + idx);
      return { ...d, date: dt, labelDate: formatShortDate(dt) };
    });
  }, [plannerYear, plannerWeek]);

  const getRecordAmounts = (r) => {
    if (r.planType === "monthly") {
      const unit = Number(r.feePerSession || 0);
      const done = Number(r.sessionsDone || 0);
      const expectedThisMonth = unit > 0 ? done * unit : Number(r.totalFee || 0);
      const paid = Number(r.paidAmount || 0);
      const remaining = Math.max(0, expectedThisMonth - paid);
      return { expected: expectedThisMonth, paid, remaining };
    }
    const expected = Number(r.totalFee || 0);
    const paid = Number(r.paidAmount || 0);
    return { expected, paid, remaining: Math.max(0, expected - paid) };
  };

  const tuitionSummary = useMemo(() => {
    let totalExpected = 0;
    let totalPaid = 0;
    let phase2Alerts = 0;
    let unpaidCount = 0;
    for (const r of tuitionRecords) {
      const { expected, paid, remaining } = getRecordAmounts(r);
      totalExpected += expected;
      totalPaid += paid;
      if (remaining > 0) unpaidCount += 1;
      if (r.planType === "two_installments" && remaining > 0 && Number(r.sessionsDone || 0) >= 14) {
        phase2Alerts += 1;
      }
    }
    return {
      totalExpected,
      totalPaid,
      totalRemaining: Math.max(0, totalExpected - totalPaid),
      unpaidCount,
      phase2Alerts,
    };
  }, [tuitionRecords]);

  const filteredTuitionRecords = useMemo(() => {
    const q = tuitionSearch.trim().toLowerCase();
    return tuitionRecords.filter((r) => {
      if (tuitionSubjectFilter !== "ALL" && r.subject !== tuitionSubjectFilter) return false;
      const { remaining } = getRecordAmounts(r);
      if (tuitionStatusFilter === "DUE" && remaining <= 0) return false;
      if (tuitionStatusFilter === "PAID" && remaining > 0) return false;
      if (tuitionStatusFilter === "PHASE2_ALERT" && !(r.planType === "two_installments" && remaining > 0 && Number(r.sessionsDone || 0) >= 14)) return false;
      if (q && !`${r.studentName} ${r.phone} ${r.subject} ${r.note}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tuitionRecords, tuitionSubjectFilter, tuitionStatusFilter, tuitionSearch]);

  function handleAddTuitionRecord(e) {
    e.preventDefault();
    const isMonthly = newStudentPlan === "monthly";
    const spw = Math.max(1, Number(newStudentSessionsPerWeek || 2));
    const sessionsTotal = isMonthly ? spw * 4 : Math.max(1, Number(newStudentSessionsTotal || 15));
    const feePerSession = isMonthly ? Math.max(0, Number(newStudentFeePerSession || 0)) : 0;
    const totalFee = isMonthly ? sessionsTotal * feePerSession : Math.max(0, Number(newStudentTotalFee || 0));
    const paidAmount = isMonthly ? 0 : Math.max(0, Number(newStudentPaidFee || 0));

    const record = {
      id: `HV-${Date.now().toString().slice(-5)}`,
      studentName: newStudentName.trim(),
      phone: newStudentPhone.trim(),
      subject: newStudentSubject,
      planType: newStudentPlan,
      totalFee,
      paidAmount,
      sessionsDone: 0,
      sessionsTotal,
      sessionsPerWeek: spw,
      feePerSession,
      cycleLabel: isMonthly
        ? `Tháng hiện tại (${spw}b/tuần → ${sessionsTotal}b/tháng)`
        : newStudentCycleLabel.trim() || (newStudentPlan === "lump_sum" ? (paidAmount >= totalFee ? "Đã đủ 100%" : "Chờ đóng 1 cục") : "Đợt 1/2 (trước học)"),
      note: newStudentNote.trim(),
      updatedAt: new Date().toLocaleDateString("vi-VN"),
    };
    setTuitionRecords((prev) => [record, ...prev]);
    setNewStudentName("");
    setNewStudentPhone("");
    setNewStudentNote("");
    setTuitionNotice(`Đã thêm học viên ${record.studentName} (${record.subject}).`);
  }

  function handleRecordInstallment(id, actionType) {
    setTuitionRecords((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const { expected } = getRecordAmounts(r);
        const currentPaid = Number(r.paidAmount || 0);
        if (actionType === "phase1_50") {
          const nextPaid = Math.max(currentPaid, Math.round(expected * 0.5));
          return { ...r, paidAmount: nextPaid, cycleLabel: "Đã xong đợt 1 (50%)", updatedAt: new Date().toLocaleDateString("vi-VN") };
        }
        if (actionType === "full_100") {
          return { ...r, paidAmount: expected, cycleLabel: "Đã thanh toán đủ", updatedAt: new Date().toLocaleDateString("vi-VN") };
        }
        if (actionType === "reset_month") {
          const spw = Number(r.sessionsPerWeek || 2);
          return {
            ...r,
            sessionsDone: 0,
            sessionsTotal: spw * 4,
            paidAmount: 0,
            cycleLabel: "Tháng mới (Chưa thanh toán)",
            updatedAt: new Date().toLocaleDateString("vi-VN"),
          };
        }
        return r;
      })
    );
    setTuitionNotice(actionType === "reset_month" ? "Đã sang tháng mới (reset buổi về 0)." : "Đã cập nhật trạng thái thanh toán.");
  }

  function handleBumpSession(id) {
    setTuitionRecords((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const nextDone = Number(r.sessionsDone || 0) + 1;
        if (r.planType === "monthly") {
          const unit = Number(r.feePerSession || 0);
          const accrued = nextDone * unit;
          return {
            ...r,
            sessionsDone: nextDone,
            cycleLabel: `B${nextDone} (${accrued.toLocaleString("vi-VN")}đ)${Number(r.paidAmount || 0) >= accrued && accrued > 0 ? " · Đã thanh toán" : " · Chưa thanh toán"}`,
            updatedAt: new Date().toLocaleDateString("vi-VN"),
          };
        }
        const capped = Math.min(Number(r.sessionsTotal || 99), nextDone);
        const alertTag = r.planType === "two_installments" && capped === 15 && Number(r.paidAmount || 0) < Number(r.totalFee || 0)
          ? " · CHẠM BUỔI 15 (NHẮC ĐỢT 2)"
          : "";
        return { ...r, sessionsDone: capped, cycleLabel: `${r.cycleLabel.split(" · ")[0]}${alertTag}`, updatedAt: new Date().toLocaleDateString("vi-VN") };
      })
    );
  }

  function handleDeleteTuitionRecord(id) {
    setTuitionRecords((prev) => prev.filter((r) => r.id !== id));
    setTuitionNotice("Đã xóa hồ sơ học phí.");
  }

  function openShiftForm(shift, preset = null) {
    setSelectedShift(shift);
    setShiftNotice("");
    setBackupShiftIds([]);
    if (preset) {
      setShiftCourse(preset.course_level || "HSK1");
      setShiftClassType("group");
    }
  }

  function toggleCourseShift(shiftId) {
    setSelectedCourseShiftIds((prev) => {
      let next = prev;
      if (prev.includes(shiftId)) next = prev.filter((x) => x !== shiftId);
      else if (prev.length < 3) next = [...prev, shiftId];
      if (next !== prev) setCourseShiftHistory((hist) => [...hist, prev]);
      return next;
    });
  }

  function undoCourseShift() {
    setCourseShiftHistory((hist) => {
      if (!hist.length) return hist;
      setSelectedCourseShiftIds(hist[hist.length - 1]);
      return hist.slice(0, -1);
    });
  }

  function clearCourseShifts() {
    setSelectedCourseShiftIds((prev) => {
      if (prev.length) setCourseShiftHistory((hist) => [...hist, prev]);
      return [];
    });
  }

  async function handleSubmitShiftRequest(e) {
    e.preventDefault();
    if (!selectedShift) return;
    setSubmittingShift(true);
    setShiftNotice("");
    const fixedSessions = DEFAULT_SESSIONS_BY_LEVEL[shiftCourse] || 15;

    if (shiftClassType === "trial") {
      const existing = trialByShift[selectedShift.id] || [];
      if (existing.length >= TRIAL_QUOTA) {
        setShiftNotice(`Ca ${selectedShift.name} đã đủ ${TRIAL_QUOTA}/${TRIAL_QUOTA} học viên chờ học thử.`);
        setSubmittingShift(false);
        return;
      }
      const newTrial = {
        id: `TRIAL-${Date.now().toString().slice(-6)}`,
        shift_id: selectedShift.id,
        day_of_week: selectedShift.dayOfWeek,
        course_level: shiftCourse,
        student_name: shiftName.trim(),
        phone: shiftPhone.trim(),
        note: `${shiftFormat}${shiftNote ? ` · ${shiftNote}` : ""}`,
        status: "waiting",
      };
      const updated = [...existing, newTrial];
      setTrialWaitlist((prev) => [newTrial, ...prev]);
      if (APPS_SCRIPT_URL) {
        try {
          await fetch(APPS_SCRIPT_URL, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderType: "Chờ học thử",
              name: newTrial.student_name,
              phone: newTrial.phone,
              levelDetail: `Học thử ${updated.length}/${TRIAL_QUOTA} · ${shiftCourse}`,
              goal: newTrial.note,
              level: shiftCourse,
              format: shiftFormat,
              mode: "trial",
              modeLabel: `Học thử (${updated.length}/${TRIAL_QUOTA})`,
              shiftSlot: `${DAYS.find((d) => d.id === selectedShift.dayOfWeek)?.label || ""} ${selectedShift.name} (${selectedShift.start}–${selectedShift.end})`,
              totalFee: 0,
              orderCode: newTrial.id,
              note: newTrial.note,
            }),
          });
        } catch {}
      }
      setShiftNotice(`Đã vào danh sách chờ học thử (${updated.length}/${TRIAL_QUOTA}).`);
      setShiftName(""); setShiftPhone(""); setShiftNote(""); setBackupShiftIds([]);
      setSubmittingShift(false);
      return;
    }

    try {
      const res = await fetch(`${ADMIN_API_URL}/waitlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shift_id: selectedShift.id,
          day_of_week: selectedShift.dayOfWeek,
          course_level: shiftCourse,
          class_type: shiftClassType,
          desired_sessions: fixedSessions,
          backup_shift_ids: backupShiftIds,
          student_name: shiftName,
          phone: shiftPhone,
          note: `${shiftFormat}${shiftNote ? ` · ${shiftNote}` : ""}`,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.item) {
        setWaitlist((prev) => [data.item, ...prev]);
        setShiftNotice(`Đã vào danh sách chờ nhóm (${data.item.student_alias}, ${fixedSessions} buổi mặc định).`);
      } else {
        setShiftNotice("Đã ghi nhận yêu cầu. Lylia sẽ liên hệ xác nhận sớm với bạn.");
      }
      setShiftName(""); setShiftPhone(""); setShiftNote(""); setBackupShiftIds([]);
    } catch {
      setShiftNotice("Không gửi được yêu cầu. Vui lòng thử lại hoặc nhắn Zalo cho Lylia.");
    } finally {
      setSubmittingShift(false);
    }
  }

  function handleMarkTrialScheduled(shiftId) {
    setTrialWaitlist((prev) => prev.map((item) => (item.shift_id === shiftId && item.status !== "scheduled" ? { ...item, status: "scheduled" } : item)));
    setShiftNotice("Đã ghi nhận mở 1 buổi học thử và reset hàng chờ học thử của ca này.");
  }

  async function handleAdminLogin(e) {
    e.preventDefault();
    setAdminLoginErr("");
    if (!SUPABASE_ANON_KEY) return setAdminLoginErr("Thiếu VITE_SUPABASE_ANON_KEY trên Vercel.");
    setAdminLoggingIn(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_ANON_KEY },
        body: JSON.stringify({ email: adminEmailInput.trim(), password: adminPasswordInput }),
      });
      const data = await res.json();
      if (!res.ok || !data?.access_token) return setAdminLoginErr(data?.error_description || "Đăng nhập admin thất bại.");
      sessionStorage.setItem("lylia_admin_token", data.access_token);
      sessionStorage.setItem("lylia_admin_email", data.user?.email || adminEmailInput.trim());
      setAdminToken(data.access_token);
      setAdminEmailLogged(data.user?.email || adminEmailInput.trim());
      setAdminPasswordInput(""); setShowAdminLogin(false); setAdminEditMode(true);
      setShiftNotice("Đã đăng nhập admin.");
    } catch {
      setAdminLoginErr("Lỗi kết nối khi đăng nhập admin.");
    } finally {
      setAdminLoggingIn(false);
    }
  }

  function handleAdminLogout() {
    sessionStorage.removeItem("lylia_admin_token");
    sessionStorage.removeItem("lylia_admin_email");
    setAdminToken(""); setAdminEmailLogged(""); setAdminEditMode(false); setLastAdminShiftChange(null); setEditingCellKey("");
    if (route === "admin-planner" || route === "admin-tuition") go("home");
    setShiftNotice("Đã đăng xuất quyền admin.");
  }

  async function handleSetShiftStatus(shift, nextStatus, { isUndo = false } = {}) {
    if (!isVerifiedAdmin || !adminToken) return setShowAdminLogin(true);
    const prevStatus = shift.status;
    const targetDay = shift.dayOfWeek || activeDay;
    setSavingShiftId(shift.id);
    setShiftNotice("");
    try {
      const res = await fetch(`${ADMIN_API_URL}/shifts/${encodeURIComponent(shift.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ day_of_week: targetDay, status: nextStatus, updated_at: new Date().toISOString() }),
      });
      if (!res.ok) return setShiftNotice(`Backend từ chối cập nhật (mã ${res.status}).`);
      setScheduleByDay((prev) => ({
        ...prev,
        [targetDay]: (prev[targetDay] || []).map((s) => (s.id === shift.id ? { ...s, status: nextStatus, hasDayOverride: true } : s)),
      }));
      setLastAdminShiftChange(isUndo ? null : { shiftId: shift.id, shiftName: shift.name, dayOfWeek: targetDay, previousStatus: prevStatus, nextStatus });
      setShiftNotice(`Đã cập nhật ${shift.name} sang "${nextStatus === "available" ? "Còn trống" : "Đã kín lịch"}".`);
    } finally {
      setSavingShiftId("");
    }
  }

  async function handleUndoAdminShiftChange() {
    if (!lastAdminShiftChange) return;
    const snap = lastAdminShiftChange;
    await handleSetShiftStatus({ id: snap.shiftId, name: snap.shiftName, dayOfWeek: snap.dayOfWeek, status: snap.nextStatus }, snap.previousStatus, { isUndo: true });
  }

  function makePlannerKey(year, week, dayId, baseShiftId) {
    return `${year}-W${String(week).padStart(2, "0")}-D${dayId}-${baseShiftId}`;
  }

  function startEditPlannerCell(dayId, baseShift) {
    const existing = plannerNotes[makePlannerKey(plannerYear, plannerWeek, dayId, baseShift.id)] || {};
    setEditingCellKey(makePlannerKey(plannerYear, plannerWeek, dayId, baseShift.id));
    setDraftStudents(existing.students || "");
    setDraftLevel(existing.level || "HSK1");
    setDraftStatus(existing.status || "Đang học");
    setDraftMemo(existing.memo || "");
    setPlannerSavedNotice("");
  }

  function savePlannerCell(dayId, baseShift) {
    const key = makePlannerKey(plannerYear, plannerWeek, dayId, baseShift.id);
    setPlannerNotes((prev) => ({
      ...prev,
      [key]: { students: draftStudents.trim(), level: draftLevel, status: draftStatus, memo: draftMemo.trim(), updatedAt: new Date().toLocaleString("vi-VN") },
    }));
    setEditingCellKey("");
    setPlannerSavedNotice(`Đã lưu ghi chú Tuần ${plannerWeek}/${plannerYear} · ${baseShift.name}.`);
  }

  function shiftPlannerWeek(delta) {
    let nextWeek = plannerWeek + delta;
    let nextYear = plannerYear;
    if (nextWeek > 52) { nextWeek = 1; nextYear += 1; }
    else if (nextWeek < 1) { nextWeek = 52; nextYear -= 1; }
    setPlannerYear(nextYear); setPlannerWeek(nextWeek); setEditingCellKey(""); setPlannerSavedNotice("");
  }

  async function onSubmitCourse(e) {
    e.preventDefault();
    setBusy(true); setMsg("");
    try {
      if (APPS_SCRIPT_URL) {
        const orderCode = `LYLIA-${Date.now().toString().slice(-6)}`;
        const noteText = String(note || "").trim();
        const allShiftsFlat = DAYS.flatMap((d) => (scheduleByDay[d.id] || []).map((s) => ({ ...s, dayLabel: d.label })));
        const pickedShifts = allShiftsFlat.filter((s) => selectedCourseShiftIds.includes(s.id));
        const pickedShiftsText = pickedShifts.map((s) => `${s.dayLabel} ${s.name} (${s.start}–${s.end})`).join("; ");
        await fetch(APPS_SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderType: "Đăng ký khóa",
            name: name.trim(),
            phone: phone.trim(),
            email: email.trim(),
            levelDetail: email ? `${active.sessions} buổi mặc định · Email: ${email}` : `${active.sessions} buổi mặc định`,
            goal: pickedShiftsText ? `${noteText ? `${noteText} · ` : ""}Ca đăng ký (${pickedShifts.length}/3): ${pickedShiftsText}` : noteText,
            level: active.label,
            format: shiftFormat || "Online",
            mode,
            modeLabel,
            shiftSlot: pickedShiftsText || "",
            totalFee: fee,
            orderCode,
            note: noteText,
          }),
        });
        setMsg(`Đăng ký thành công (mã ${orderCode}), Lylia sẽ liên hệ xác nhận lịch học với bạn`);
      } else {
        setMsg("Chưa cấu hình VITE_APPS_SCRIPT_URL; bạn có thể liên hệ trực tiếp qua Zalo.");
      }
    } finally {
      setBusy(false);
    }
  }

  function handleLogin(e) {
    e.preventDefault();
    const raw = loginCode.trim();
    const lower = raw.toLowerCase();
    const emailHit = allowedEmails.find((x) => x.email === lower);
    if (emailHit) {
      setLoginErr("");
      setAuth({ code: `EMAIL:${emailHit.email}`, course: ALL.find((c) => c.id === emailHit.courseId) || COURSES[0], deckId: emailHit.deckId || "ALL" });
      if (emailHit.deckId) setFcDeckFilter(emailHit.deckId);
      go("portal");
      return;
    }
    const hit = STUDENT_CODES.find((x) => x.code === raw.toUpperCase() && x.status === "active");
    if (!hit) return setLoginErr("Email chưa được cấp quyền hoặc mã học viên không hợp lệ.");
    setLoginErr("");
    setAuth({ code: hit.code, course: ALL.find((c) => c.id === hit.courseId) || COURSES[0], deckId: "ALL" });
    go("portal");
  }

  const card = { background: P.white, border: `1px solid ${P.border}`, borderRadius: 22, padding: 24 };
  const btnMain = { padding: "11px 18px", borderRadius: 14, border: "none", background: P.deep, color: P.white, fontWeight: 600, cursor: "pointer", textDecoration: "none", display: "inline-block" };
  const btnSub = { padding: "11px 18px", borderRadius: 14, border: `1px solid ${P.pink}`, background: P.white, color: P.ink, fontWeight: 600, cursor: "pointer", textDecoration: "none", display: "inline-block" };
  const inp = { padding: 11, borderRadius: 12, border: `1px solid ${P.border}`, background: P.white, color: P.ink, width: "100%", boxSizing: "border-box" };

  const activeHub = HSK_HUBS.find((h) => h.level === selectedHubLevel) || HSK_HUBS[0];

  const renderShiftPoolBadge = (shift) => {
    const queue = waitlistByShift[shift.id] || [];
    const tQueue = trialByShift[shift.id] || [];
    const isAvail = shift.status === "available";
    const canEdit = Boolean(isVerifiedAdmin && adminToken && adminEditMode);
    const busyRow = savingShiftId === shift.id;

    return (
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <span style={{ padding: "5px 12px", borderRadius: 999, fontSize: 13, fontWeight: 600, background: isAvail ? P.availBg : P.bookedBg, color: isAvail ? P.availText : P.bookedText }}>
          {isAvail ? "✓ Còn trống" : "🔒 Đã kín lịch"}
        </span>
        {queue.length > 0 && <span style={{ padding: "5px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600, background: P.waitBg, color: P.waitText }}>👥 Chờ {queue.length}/3</span>}
        {tQueue.length > 0 && <span style={{ padding: "5px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600, background: "#FFF1D6", color: "#8A5A00" }}>🎓 Học thử {tQueue.length}/{TRIAL_QUOTA}</span>}
        {canEdit && (
          <div style={{ display: "inline-flex", gap: 6 }}>
            <button type="button" disabled={busyRow || isAvail} onClick={(e) => { e.stopPropagation(); handleSetShiftStatus(shift, "available"); }} style={{ padding: "5px 10px", borderRadius: 10, border: `1px solid ${P.pink}`, background: isAvail ? P.pastel : P.white, color: P.availText, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Còn trống</button>
            <button type="button" disabled={busyRow || !isAvail} onClick={(e) => { e.stopPropagation(); handleSetShiftStatus(shift, "booked"); }} style={{ padding: "5px 10px", borderRadius: 10, border: `1px solid ${P.border}`, background: !isAvail ? P.bookedBg : P.white, color: P.bookedText, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Đã kín lịch</button>
          </div>
        )}
      </div>
    );
  };

  const renderScheduleSection = () => {
    const pickedQueue = selectedShift ? waitlistByShift[selectedShift.id] || [] : [];
    const pickedTrialQueue = selectedShift ? trialByShift[selectedShift.id] || [] : [];
    const fixedSessions = DEFAULT_SESSIONS_BY_LEVEL[shiftCourse] || 15;

    return (
      <section style={{ ...card, background: `linear-gradient(180deg, ${P.white} 0%, #FFF3F8 100%)` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.1, color: P.deep, background: P.pastel, padding: "4px 10px", borderRadius: 999 }}>LYLIA CHINESE</span>
            <h2 style={{ margin: "10px 0 4px", fontFamily: '"Playfair Display", serif', fontSize: 26 }}>LỊCH HỌC & GHÉP NHÓM LINH HOẠT</h2>
            <p style={{ margin: 0, color: P.soft, fontSize: 14 }}>Bấm vào ca học để ghép nhóm hoặc vào danh sách chờ học thử (đủ 5 người mở 1 buổi).</p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {isVerifiedAdmin ? (
              <>
                <button type="button" onClick={() => go("admin-tuition")} style={btnMain}>Học phí</button>
                <button type="button" onClick={() => go("admin-planner")} style={btnSub}>Sổ lịch Admin</button>
                <button type="button" onClick={() => setAdminEditMode((v) => !v)} style={btnSub}>{adminEditMode ? "Xong chỉnh sửa" : "Chỉnh sửa lịch học"}</button>
                <button type="button" onClick={handleAdminLogout} style={{ ...btnSub, fontSize: 12 }}>Thoát admin</button>
              </>
            ) : (
              <button type="button" onClick={() => setShowAdminLogin((v) => !v)} style={{ ...btnSub, fontSize: 12 }}>Đăng nhập admin</button>
            )}
          </div>
        </div>

        {!isVerifiedAdmin && showAdminLogin && (
          <form onSubmit={handleAdminLogin} style={{ marginTop: 14, padding: 14, borderRadius: 16, background: P.white, border: `1px solid ${P.pink}`, display: "grid", gap: 10 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 10 }}>
              <input type="email" required placeholder="Email admin" value={adminEmailInput} onChange={(e) => setAdminEmailInput(e.target.value)} style={inp} />
              <input type="password" required placeholder="Mật khẩu" value={adminPasswordInput} onChange={(e) => setAdminPasswordInput(e.target.value)} style={inp} />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="submit" disabled={adminLoggingIn} style={btnMain}>{adminLoggingIn ? "Đang đăng nhập..." : "Xác nhận"}</button>
              <button type="button" onClick={() => setShowAdminLogin(false)} style={btnSub}>Đóng</button>
            </div>
            {adminLoginErr && <div style={{ color: "#A62626", fontSize: 13 }}>{adminLoginErr}</div>}
          </form>
        )}

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 18, marginBottom: 14 }}>
          {DAYS.map((d) => (
            <button key={d.id} type="button" onClick={() => { setActiveDay(d.id); setSelectedShift(null); }} style={{ padding: "8px 14px", borderRadius: 999, border: `1px solid ${d.id === activeDay ? P.deep : P.border}`, background: d.id === activeDay ? P.deep : P.white, color: d.id === activeDay ? P.white : P.ink, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
              {d.label}
            </button>
          ))}
        </div>

        {!hasAnyDayOverride && (
          <div style={{ background: "#EBF4FA", border: `1px solid ${P.blue}`, borderRadius: 14, padding: "10px 14px", fontSize: 13, marginBottom: 14 }}>
            Đang hiển thị khung giờ trống chung; bạn vẫn có thể bấm vào từng ca để ghép nhóm hoặc chờ học thử.
          </div>
        )}

        {!isMobile ? (
          <div style={{ overflowX: "auto", borderRadius: 16, border: `1px solid ${P.border}`, background: P.white }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ background: P.pastel, textAlign: "left" }}>
                  <th style={{ padding: "12px 16px" }}>Ca học</th>
                  <th style={{ padding: "12px 16px" }}>Thời gian</th>
                  <th style={{ padding: "12px 16px" }}>Trạng thái & Hàng chờ</th>
                </tr>
              </thead>
              <tbody>
                {dayShifts.map((s) => (
                  <tr key={s.id} onClick={() => openShiftForm(s)} style={{ borderTop: `1px solid ${P.border}`, cursor: "pointer", background: selectedShift?.id === s.id ? "#FFF0F6" : P.white }}>
                    <td style={{ padding: "13px 16px", fontWeight: 600 }}>{s.name}</td>
                    <td style={{ padding: "13px 16px", color: P.soft }}>{s.start} – {s.end}</td>
                    <td style={{ padding: "13px 16px" }}>{renderShiftPoolBadge(s)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {dayShifts.map((s) => (
              <div key={s.id} onClick={() => openShiftForm(s)} style={{ padding: 14, borderRadius: 16, border: `1px solid ${selectedShift?.id === s.id ? P.deep : P.border}`, background: selectedShift?.id === s.id ? "#FFF0F6" : P.white, display: "grid", gap: 8, cursor: "pointer" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>{s.name}</strong>
                  <span style={{ fontSize: 13, color: P.soft }}>{s.start}–{s.end}</span>
                </div>
                {renderShiftPoolBadge(s)}
              </div>
            ))}
          </div>
        )}

        {selectedShift && (
          <div style={{ marginTop: 18, padding: 18, borderRadius: 18, background: P.white, border: `1px solid ${P.pink}`, display: "grid", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <strong>{DAYS.find((d) => d.id === selectedShift.dayOfWeek)?.label} · {selectedShift.name} ({selectedShift.start}–{selectedShift.end})</strong>
              <div style={{ display: "flex", gap: 6 }}>
                <button type="button" onClick={() => setShiftClassType("group")} style={{ padding: "6px 12px", borderRadius: 999, border: `1px solid ${P.pink}`, background: shiftClassType === "group" ? P.pastel : P.white, fontSize: 12, cursor: "pointer" }}>Ghép nhóm ({pickedQueue.length})</button>
                <button type="button" onClick={() => setShiftClassType("trial")} style={{ padding: "6px 12px", borderRadius: 999, border: "1px solid #F2D69A", background: shiftClassType === "trial" ? "#FFF1D6" : P.white, fontSize: 12, cursor: "pointer" }}>Chờ học thử ({pickedTrialQueue.length}/{TRIAL_QUOTA})</button>
                <button type="button" onClick={() => setSelectedShift(null)} style={{ background: "none", border: "none", color: P.soft, cursor: "pointer" }}>Đóng</button>
              </div>
            </div>
            {shiftClassType === "trial" && isVerifiedAdmin && pickedTrialQueue.length > 0 && (
              <button type="button" onClick={() => handleMarkTrialScheduled(selectedShift.id)} style={{ ...btnMain, width: "fit-content", background: "#8A5A00", fontSize: 12 }}>Đã mở buổi học thử (reset)</button>
            )}
            <form onSubmit={handleSubmitShiftRequest} style={{ display: "grid", gap: 10 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 10 }}>
                <select value={shiftCourse} onChange={(e) => setShiftCourse(e.target.value)} style={inp}><option value="HSK1">HSK1</option><option value="HSK2">HSK2</option><option value="HSK3">HSK3</option><option value="HSK4">HSK4</option></select>
                <select value={shiftFormat} onChange={(e) => setShiftFormat(e.target.value)} style={inp}><option value="Online">Online</option><option value="Trực tiếp">Trực tiếp</option></select>
                <div style={{ ...inp, background: "#FAF5F8", color: P.soft }}>Mặc định: {fixedSessions} buổi</div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 10 }}>
                <input required placeholder="Họ và tên" value={shiftName} onChange={(e) => setShiftName(e.target.value)} style={inp} />
                <input required type="tel" placeholder="Số điện thoại / Zalo" value={shiftPhone} onChange={(e) => setShiftPhone(e.target.value)} style={inp} />
              </div>
              <input placeholder="Ghi chú" value={shiftNote} onChange={(e) => setShiftNote(e.target.value)} style={inp} />
              <button type="submit" disabled={submittingShift} style={btnMain}>{shiftClassType === "trial" ? "Vào danh sách chờ học thử" : "Gửi yêu cầu"}</button>
            </form>
          </div>
        )}

        {(shiftNotice || (isVerifiedAdmin && lastAdminShiftChange)) && (
          <div style={{ marginTop: 12, padding: 12, borderRadius: 12, background: P.pastel, fontWeight: 600, fontSize: 14, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span>{shiftNotice}</span>
            {isVerifiedAdmin && lastAdminShiftChange && (
              <button type="button" onClick={handleUndoAdminShiftChange} style={{ ...btnSub, padding: "6px 12px", fontSize: 12 }}>Hoàn tác chốt lịch ({lastAdminShiftChange.shiftName})</button>
            )}
          </div>
        )}
      </section>
    );
  };

  const renderAdminPlannerPage = () => {
    if (!isVerifiedAdmin) {
      return (
        <section style={{ ...card, maxWidth: 520, margin: "0 auto", display: "grid", gap: 12 }}>
          <h1 style={{ margin: 0, fontFamily: '"Playfair Display", serif' }}>Sổ lịch theo dõi (Chỉ Admin)</h1>
          <form onSubmit={handleAdminLogin} style={{ display: "grid", gap: 10 }}>
            <input type="email" required placeholder="Email admin" value={adminEmailInput} onChange={(e) => setAdminEmailInput(e.target.value)} style={inp} />
            <input type="password" required placeholder="Mật khẩu" value={adminPasswordInput} onChange={(e) => setAdminPasswordInput(e.target.value)} style={inp} />
            <button type="submit" disabled={adminLoggingIn} style={btnMain}>Đăng nhập admin</button>
          </form>
        </section>
      );
    }

    const activeEditMeta = (() => {
      if (!editingCellKey) return null;
      for (const d of DAYS) {
        for (const s of BASE_SHIFTS) {
          if (makePlannerKey(plannerYear, plannerWeek, d.id, s.id) === editingCellKey) return { day: d, shift: s };
        }
      }
      return null;
    })();

    return (
      <section style={{ ...card, background: "linear-gradient(180deg, #FFFDF9 0%, #FFF4F8 100%)", display: "grid", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: P.deep, background: P.pastel, padding: "4px 10px", borderRadius: 999 }}>SỔ LỊCH 52 TUẦN</span>
            <h1 style={{ margin: "8px 0 2px", fontFamily: '"Playfair Display", serif', fontSize: 26 }}>Bảng lịch học viên theo tuần</h1>
            <p style={{ margin: 0, color: P.soft, fontSize: 13 }}>Tuần {plannerWeek}/52 · {plannerYear} ({weekDates[0]?.labelDate} – {weekDates[6]?.labelDate}) · Bấm ô để ghi ai học buổi nào.</p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <button type="button" onClick={() => go("admin-tuition")} style={btnSub}>Sang trang Học phí</button>
            <button type="button" onClick={() => shiftPlannerWeek(-1)} style={btnSub}>← Tuần trước</button>
            <select value={plannerWeek} onChange={(e) => { setPlannerWeek(Number(e.target.value)); setEditingCellKey(""); setPlannerSavedNotice(""); }} style={{ ...inp, width: "auto", padding: "9px 12px", fontWeight: 600 }}>
              {Array.from({ length: 52 }, (_, i) => i + 1).map((w) => <option key={w} value={w}>Tuần {w}</option>)}
            </select>
            <button type="button" onClick={() => shiftPlannerWeek(1)} style={btnMain}>Lật tuần sau →</button>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: 12, color: P.soft, fontWeight: 600 }}>Chú thích màu pastel:</span>
          {Object.values(COURSE_PASTEL_STYLES).map((item) => (
            <span key={item.label} style={{ padding: "4px 10px", borderRadius: 999, fontSize: 11.5, fontWeight: 700, background: item.bg, color: item.text, border: `1px solid ${item.border}` }}>
              {item.label}
            </span>
          ))}
        </div>

        <div style={{ overflowX: "auto", borderRadius: 18, border: `1px solid ${P.pink}`, background: P.white, boxShadow: "0 6px 20px rgba(199,127,159,0.08)" }}>
          <table style={{ width: "100%", minWidth: 860, borderCollapse: "collapse", fontSize: 12.5 }}>
            <thead>
              <tr style={{ background: P.pastel }}>
                <th style={{ padding: "12px 12px", textAlign: "left", position: "sticky", left: 0, background: P.pastel, zIndex: 2, borderRight: `1px solid ${P.pink}`, width: 135 }}>Ca / Giờ</th>
                {weekDates.map((d) => (
                  <th key={d.id} style={{ padding: "10px 10px", textAlign: "left", borderRight: `1px solid ${P.border}`, minWidth: 112 }}>
                    <div style={{ fontWeight: 700, color: P.ink }}>{d.label}</div>
                    <div style={{ fontSize: 11, color: P.soft, fontWeight: 500 }}>{d.labelDate}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BASE_SHIFTS.map((baseShift) => (
                <tr key={baseShift.id} style={{ borderTop: `1px solid ${P.border}` }}>
                  <td style={{ padding: "10px 12px", position: "sticky", left: 0, background: "#FFF9FC", zIndex: 1, borderRight: `1px solid ${P.pink}`, verticalAlign: "top" }}>
                    <div style={{ fontWeight: 700, color: P.ink }}>{baseShift.name}</div>
                    <div style={{ fontSize: 11, color: P.soft }}>{baseShift.start}–{baseShift.end}</div>
                  </td>
                  {weekDates.map((d) => {
                    const key = makePlannerKey(plannerYear, plannerWeek, d.id, baseShift.id);
                    const entry = plannerNotes[key] || {};
                    const isSelected = editingCellKey === key;
                    const hasContent = Boolean(entry.students || entry.memo);
                    const levelKey = entry.level || "HSK1";
                    const pastel = getCoursePastel(levelKey);
                    return (
                      <td
                        key={key}
                        onClick={() => startEditPlannerCell(d.id, baseShift)}
                        style={{
                          padding: "8px 9px",
                          borderRight: `1px solid ${P.border}`,
                          borderBottom: hasContent ? `2px solid ${pastel.border}` : `1px solid ${P.border}`,
                          verticalAlign: "top",
                          cursor: "pointer",
                          background: isSelected ? "#FFE4F0" : hasContent ? pastel.bg : P.white,
                          outline: isSelected ? `2px solid ${P.deep}` : "none",
                          outlineOffset: -2,
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 4, marginBottom: 4 }}>
                          <span style={{ fontSize: 10.5, fontWeight: 700, padding: "2px 6px", borderRadius: 999, background: hasContent ? pastel.badgeBg : "#F5F2F4", color: hasContent ? pastel.text : P.soft }}>
                            {levelKey}
                          </span>
                          <span style={{ fontSize: 10, color: P.soft }}>{entry.status || "Trống"}</span>
                        </div>
                        <div style={{ fontWeight: 600, color: hasContent ? P.ink : "#B4A6B1", lineHeight: 1.35, minHeight: 28 }}>
                          {entry.students || "+ Ghi học viên"}
                        </div>
                        {entry.memo && <div style={{ fontSize: 11, color: P.soft, marginTop: 3, lineHeight: 1.3, wordBreak: "break-word" }}>{entry.memo}</div>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {activeEditMeta && (
          <div style={{ padding: 18, borderRadius: 18, background: P.white, border: `1px solid ${P.deep}`, display: "grid", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <strong>Sửa ô: Tuần {plannerWeek}/{plannerYear} · {activeEditMeta.day.label} ({weekDates.find((x) => x.id === activeEditMeta.day.id)?.labelDate}) · {activeEditMeta.shift.name} ({activeEditMeta.shift.start}–{activeEditMeta.shift.end})</strong>
              <button type="button" onClick={() => setEditingCellKey("")} style={{ background: "none", border: "none", color: P.soft, cursor: "pointer" }}>Đóng</button>
            </div>
            <input placeholder="Ai học buổi này? (VD: Lan, Minh - nhóm HSK2 / Toán 8)" value={draftStudents} onChange={(e) => setDraftStudents(e.target.value)} style={inp} />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 8 }}>
              <select value={draftLevel} onChange={(e) => setDraftLevel(e.target.value)} style={inp}>
                <option value="HSK1">HSK1</option><option value="HSK2">HSK2</option><option value="HSK3">HSK3</option><option value="HSK4">HSK4</option><option value="Toán 8">Toán 8</option><option value="Toán 11">Toán 11</option>
              </select>
              <select value={draftStatus} onChange={(e) => setDraftStatus(e.target.value)} style={inp}>
                <option value="Đang học">Đang học</option><option value="Đủ 5 người chờ thử">Đủ 5 người chờ thử</option><option value="Trống ca">Trống ca</option>
              </select>
            </div>
            <input placeholder="Ghi chú bài học / học phí / nhắc lịch" value={draftMemo} onChange={(e) => setDraftMemo(e.target.value)} style={inp} />
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" onClick={() => savePlannerCell(activeEditMeta.day.id, activeEditMeta.shift)} style={btnMain}>Lưu ô</button>
              <button type="button" onClick={() => { const key = makePlannerKey(plannerYear, plannerWeek, activeEditMeta.day.id, activeEditMeta.shift.id); setPlannerNotes((prev) => { const next = { ...prev }; delete next[key]; return next; }); setEditingCellKey(""); setPlannerSavedNotice("Đã xóa ghi chú ô này."); }} style={btnSub}>Xóa ô</button>
            </div>
          </div>
        )}
        {plannerSavedNotice && <div style={{ padding: 12, borderRadius: 12, background: P.pastel, fontWeight: 600, fontSize: 13 }}>{plannerSavedNotice}</div>}
      </section>
    );
  };

  const renderAdminTuitionPage = () => {
    if (!isVerifiedAdmin) {
      return (
        <section style={{ ...card, maxWidth: 520, margin: "0 auto", display: "grid", gap: 12 }}>
          <h1 style={{ margin: 0, fontFamily: '"Playfair Display", serif' }}>Sổ theo dõi học phí (Chỉ Admin)</h1>
          <form onSubmit={handleAdminLogin} style={{ display: "grid", gap: 10 }}>
            <input type="email" required placeholder="Email admin" value={adminEmailInput} onChange={(e) => setAdminEmailInput(e.target.value)} style={inp} />
            <input type="password" required placeholder="Mật khẩu" value={adminPasswordInput} onChange={(e) => setAdminPasswordInput(e.target.value)} style={inp} />
            <button type="submit" disabled={adminLoggingIn} style={btnMain}>Đăng nhập admin</button>
          </form>
        </section>
      );
    }

    const isMonthlyForm = newStudentPlan === "monthly";

    return (
      <section style={{ ...card, background: "linear-gradient(180deg, #FFFFFF 0%, #FFF5F9 100%)", display: "grid", gap: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: P.deep, background: P.pastel, padding: "4px 10px", borderRadius: 999 }}>CHỈ ADMIN · HSK 1–4, TOÁN 8 & TOÁN 11</span>
            <h1 style={{ margin: "8px 0 4px", fontFamily: '"Playfair Display", serif', fontSize: 28 }}>Tổng hợp tình trạng nộp học phí</h1>
            <p style={{ margin: 0, color: P.soft, fontSize: 13 }}>
              Đóng 1 cục, chia 2 đợt (50% trước học – 50% khi chạm buổi 15) và đóng theo tháng/buổi (tự cộng tiền mỗi buổi rồi chốt cuối tháng).
            </p>
          </div>
          <button type="button" onClick={() => go("admin-planner")} style={btnSub}>Mở sổ lịch 52 tuần</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12 }}>
          <div style={{ padding: 14, borderRadius: 16, background: P.white, border: `1px solid ${P.border}` }}>
            <div style={{ fontSize: 11, color: P.soft, fontWeight: 700 }}>ĐÃ THU</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: P.availText, marginTop: 4 }}>{vnd(tuitionSummary.totalPaid)}</div>
          </div>
          <div style={{ padding: 14, borderRadius: 16, background: P.white, border: `1px solid ${P.border}` }}>
            <div style={{ fontSize: 11, color: P.soft, fontWeight: 700 }}>CÒN PHẢI THU</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#A62626", marginTop: 4 }}>{vnd(tuitionSummary.totalRemaining)}</div>
          </div>
          <div style={{ padding: 14, borderRadius: 16, background: P.white, border: `1px solid ${P.border}` }}>
            <div style={{ fontSize: 11, color: P.soft, fontWeight: 700 }}>HV CHƯA THANH TOÁN ĐỦ</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: P.ink, marginTop: 4 }}>{tuitionSummary.unpaidCount} HV</div>
          </div>
          <div style={{ padding: 14, borderRadius: 16, background: "#FFF3D6", border: "1px solid #F2D69A" }}>
            <div style={{ fontSize: 11, color: "#8A5A00", fontWeight: 700 }}>CẢNH BÁO ĐỢT 2 (BUỔI ≥14)</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#8A5A00", marginTop: 4 }}>{tuitionSummary.phase2Alerts} HV</div>
          </div>
        </div>

        <form onSubmit={handleAddTuitionRecord} style={{ padding: 16, borderRadius: 18, background: P.white, border: `1px solid ${P.pink}`, display: "grid", gap: 10 }}>
          <strong style={{ fontSize: 14 }}>+ Thêm học viên vào sổ học phí</strong>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 10 }}>
            <input required placeholder="Họ tên học viên" value={newStudentName} onChange={(e) => setNewStudentName(e.target.value)} style={inp} />
            <input placeholder="SĐT / Zalo" value={newStudentPhone} onChange={(e) => setNewStudentPhone(e.target.value)} style={inp} />
            <select value={newStudentSubject} onChange={(e) => setNewStudentSubject(e.target.value)} style={inp}>
              {SUBJECT_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={newStudentPlan} onChange={(e) => setNewStudentPlan(e.target.value)} style={inp}>
              <option value="two_installments">Chia 2 đợt (50% - 50%)</option>
              <option value="lump_sum">Đóng 1 cục (100%)</option>
              <option value="monthly">Theo tháng / tính từng buổi</option>
            </select>
          </div>
          {isMonthlyForm ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 10 }}>
              <input type="number" min="1" max="7" required placeholder="Số buổi/tuần" value={newStudentSessionsPerWeek} onChange={(e) => setNewStudentSessionsPerWeek(e.target.value)} style={inp} />
              <div style={{ ...inp, background: "#FAF5F8", color: P.soft }}>
                Suy ra: <b>{Math.max(1, Number(newStudentSessionsPerWeek || 0)) * 4} buổi/tháng</b>
              </div>
              <input type="number" min="0" step="10000" required placeholder="Đơn giá/buổi (VD: 120000)" value={newStudentFeePerSession} onChange={(e) => setNewStudentFeePerSession(e.target.value)} style={inp} />
              <div style={{ ...inp, background: "#FAF5F8", color: P.availText }}>
                Dự tính tháng: <b>{vnd(Math.max(1, Number(newStudentSessionsPerWeek || 0)) * 4 * Math.max(0, Number(newStudentFeePerSession || 0)))}</b>
              </div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 10 }}>
              <input type="number" min="0" step="10000" required placeholder="Tổng học phí" value={newStudentTotalFee} onChange={(e) => setNewStudentTotalFee(e.target.value)} style={inp} />
              <input type="number" min="0" step="10000" required placeholder="Đã đóng" value={newStudentPaidFee} onChange={(e) => setNewStudentPaidFee(e.target.value)} style={inp} />
              <input type="number" min="1" required placeholder="Tổng số buổi" value={newStudentSessionsTotal} onChange={(e) => setNewStudentSessionsTotal(e.target.value)} style={inp} />
              <input placeholder="Đợt hiện tại (VD: Đợt 1/2)" value={newStudentCycleLabel} onChange={(e) => setNewStudentCycleLabel(e.target.value)} style={inp} />
            </div>
          )}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input placeholder="Ghi chú (VD: 120k/buổi, cuối tháng chốt)" value={newStudentNote} onChange={(e) => setNewStudentNote(e.target.value)} style={{ ...inp, flex: 1, minWidth: 220 }} />
            <button type="submit" style={btnMain}>Lưu học viên</button>
          </div>
        </form>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <input placeholder="Tìm tên, SĐT, ghi chú..." value={tuitionSearch} onChange={(e) => setTuitionSearch(e.target.value)} style={{ ...inp, width: 220 }} />
          <select value={tuitionSubjectFilter} onChange={(e) => setTuitionSubjectFilter(e.target.value)} style={{ ...inp, width: "auto" }}>
            <option value="ALL">Tất cả môn</option>
            {SUBJECT_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={tuitionStatusFilter} onChange={(e) => setTuitionStatusFilter(e.target.value)} style={{ ...inp, width: "auto" }}>
            <option value="ALL">Tất cả trạng thái</option>
            <option value="DUE">Chưa thanh toán đủ</option>
            <option value="PHASE2_ALERT">Sắp/đã chạm buổi 15 (chờ đợt 2)</option>
            <option value="PAID">Đã thanh toán</option>
          </select>
        </div>

        <div style={{ overflowX: "auto", borderRadius: 18, border: `1px solid ${P.border}`, background: P.white }}>
          <table style={{ width: "100%", minWidth: 960, borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: P.pastel, textAlign: "left" }}>
                <th style={{ padding: "12px 12px" }}>Học viên</th>
                <th style={{ padding: "12px 12px" }}>Môn</th>
                <th style={{ padding: "12px 12px" }}>Hình thức / Tuần</th>
                <th style={{ padding: "12px 12px" }}>Buổi đã học</th>
                <th style={{ padding: "12px 12px" }}>Phát sinh / Đã thu</th>
                <th style={{ padding: "12px 12px" }}>Trạng thái / Còn thiếu</th>
                <th style={{ padding: "12px 12px" }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredTuitionRecords.map((r) => {
                const { expected, paid, remaining } = getRecordAmounts(r);
                const isMonthly = r.planType === "monthly";
                const isPhase2Alert = r.planType === "two_installments" && remaining > 0 && Number(r.sessionsDone || 0) >= 14;
                const spw = Number(r.sessionsPerWeek || 0);
                const monthlyEst = spw > 0 ? spw * 4 : r.sessionsTotal;
                const planLabel = r.planType === "lump_sum" ? "1 cục" : r.planType === "two_installments" ? "2 đợt (50/50)" : `Theo tháng (${vnd(r.feePerSession)}/b)`;

                return (
                  <tr key={r.id} style={{ borderTop: `1px solid ${P.border}`, background: isPhase2Alert ? "#FFF9EB" : P.white }}>
                    <td style={{ padding: "11px 12px" }}>
                      <div style={{ fontWeight: 700 }}>{r.studentName}</div>
                      <div style={{ fontSize: 11, color: P.soft }}>{r.phone || "—"} · {r.cycleLabel}</div>
                      {r.note && <div style={{ fontSize: 11, color: P.deep }}>{r.note}</div>}
                    </td>
                    <td style={{ padding: "11px 12px", fontWeight: 600 }}>{r.subject}</td>
                    <td style={{ padding: "11px 12px" }}>
                      <div>{planLabel}</div>
                      {isMonthly && spw > 0 && <div style={{ fontSize: 11, color: P.soft }}>{spw} buổi/tuần → {monthlyEst} buổi/tháng</div>}
                    </td>
                    <td style={{ padding: "11px 12px" }}>
                      <div><b>{r.sessionsDone}</b>/{r.sessionsTotal} buổi</div>
                      <button type="button" onClick={() => handleBumpSession(r.id)} style={{ marginTop: 4, padding: "4px 9px", borderRadius: 8, border: `1px solid ${P.pink}`, background: "#FFF6FA", color: P.availText, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
                        {isMonthly && r.feePerSession > 0 ? `+1 buổi (+${Math.round(r.feePerSession / 1000)}k)` : "+1 buổi"}
                      </button>
                    </td>
                    <td style={{ padding: "11px 12px" }}>
                      <div style={{ fontWeight: 700, color: P.ink }}>{isMonthly ? `Tạm tính: ${vnd(expected)}` : `Tổng: ${vnd(expected)}`}</div>
                      <div style={{ fontSize: 11, color: P.availText }}>Đã thu: {vnd(paid)}</div>
                    </td>
                    <td style={{ padding: "11px 12px", fontWeight: 700, color: remaining > 0 ? "#A62626" : "#2E7D32" }}>
                      {expected === 0 && isMonthly ? "Chưa có buổi học" : remaining > 0 ? `Chưa thanh toán (${vnd(remaining)})` : "Đã thanh toán"}
                    </td>
                    <td style={{ padding: "11px 12px" }}>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {r.planType === "two_installments" && remaining > 0 && paid < expected * 0.5 && (
                          <button type="button" onClick={() => handleRecordInstallment(r.id, "phase1_50")} style={{ padding: "5px 8px", borderRadius: 8, border: `1px solid ${P.pink}`, background: P.pastel, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>Đợt 1 (50%)</button>
                        )}
                        {remaining > 0 && (
                          <button type="button" onClick={() => handleRecordInstallment(r.id, "full_100")} style={{ padding: "5px 8px", borderRadius: 8, border: "none", background: P.deep, color: P.white, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                            {isMonthly ? "Chốt đã thanh toán" : "Đủ 100%"}
                          </button>
                        )}
                        {isMonthly && (
                          <button type="button" onClick={() => handleRecordInstallment(r.id, "reset_month")} style={{ padding: "5px 8px", borderRadius: 8, border: `1px solid ${P.blue}`, background: P.waitBg, color: P.waitText, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>Tháng mới</button>
                        )}
                        <button type="button" onClick={() => handleDeleteTuitionRecord(r.id)} style={{ padding: "5px 8px", borderRadius: 8, border: `1px solid ${P.border}`, background: P.white, color: P.soft, fontSize: 11, cursor: "pointer" }}>Xóa</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredTuitionRecords.length === 0 && (
                <tr><td colSpan={7} style={{ padding: 18, textAlign: "center", color: P.soft }}>Chưa có học viên khớp bộ lọc.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {tuitionNotice && <div style={{ padding: 12, borderRadius: 12, background: P.pastel, fontWeight: 600, fontSize: 13 }}>{tuitionNotice}</div>}
      </section>
    );
  };

  const renderEmailAccessSection = () => (
    <section id="email-access" style={{ background: "#FFF9FC", padding: "72px 24px", borderTop: `1px solid ${P.border}` }}>
      <div style={{ maxWidth: 1020, margin: "0 auto", display: "grid", gap: 22 }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 2.2, color: P.soft, fontWeight: 600, marginBottom: 10 }}>
            QUYỀN TRUY CẬP HỌC VIÊN · KIỂU NOTION
          </div>
          <h2 style={{ margin: 0, fontFamily: '"Playfair Display", serif', fontSize: "clamp(26px, 3.6vw, 34px)", color: P.plum, fontWeight: 500 }}>
            Cấp quyền email & bộ Flashcard cho học viên
          </h2>
          <p style={{ margin: "8px 0 0", color: P.soft, fontSize: 14 }}>
            Học viên nhập email đã được cấp quyền để mở khu vực học tập & bộ Flashcard được giao; Admin có thể cấp hoặc thu hồi email trực tiếp.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 18 }}>
          <form onSubmit={handleCheckStudentEmail} style={{ ...card, display: "grid", gap: 12, alignContent: "start" }}>
            <strong style={{ fontSize: 15, color: P.plum }}>Học viên kiểm tra quyền truy cập</strong>
            <input
              type="email"
              required
              placeholder="Nhập email học viên (vd: hocvien.demo@gmail.com)"
              value={studentCheckEmail}
              onChange={(e) => setStudentCheckEmail(e.target.value)}
              style={inp}
            />
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button type="submit" style={btnMain}>Kiểm tra & Vào học</button>
              {auth && <button type="button" onClick={() => go("portal")} style={btnSub}>Mở khu vực học tập</button>}
            </div>
            {studentCheckStatus && (
              <div
                style={{
                  padding: 12,
                  borderRadius: 12,
                  fontSize: 13,
                  fontWeight: 600,
                  background: studentCheckStatus.ok ? P.availBg : "#FDECEC",
                  color: studentCheckStatus.ok ? P.availText : "#A62626",
                }}
              >
                {studentCheckStatus.message}
              </div>
            )}
          </form>

          <div style={{ ...card, display: "grid", gap: 12, alignContent: "start" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <strong style={{ fontSize: 15, color: P.plum }}>Danh sách email được cấp quyền ({allowedEmails.length})</strong>
              {!isVerifiedAdmin && (
                <button type="button" onClick={() => setShowAdminLogin(true)} style={{ ...btnSub, padding: "5px 11px", fontSize: 12 }}>
                  Đăng nhập Admin để cấp quyền
                </button>
              )}
            </div>

            {isVerifiedAdmin && (
              <form onSubmit={handleGrantEmailAccess} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input
                  type="email"
                  required
                  placeholder="Email học viên cần cấp quyền"
                  value={grantEmailInput}
                  onChange={(e) => setGrantEmailInput(e.target.value)}
                  style={{ ...inp, flex: 1, minWidth: 180 }}
                />
                <select value={grantCourseId} onChange={(e) => setGrantCourseId(e.target.value)} style={{ ...inp, width: "auto" }}>
                  {ALL.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
                <select value={grantDeckId} onChange={(e) => setGrantDeckId(e.target.value)} style={{ ...inp, width: "auto" }}>
                  <option value="ALL">Tất cả bộ thẻ</option>
                  {decks.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
                </select>
                <button type="submit" style={btnMain}>Cấp quyền</button>
              </form>
            )}

            <div style={{ display: "grid", gap: 8, maxHeight: 210, overflowY: "auto" }}>
              {allowedEmails.map((item) => {
                const course = ALL.find((c) => c.id === item.courseId) || COURSES[0];
                const deck = decks.find((d) => d.id === item.deckId);
                return (
                  <div
                    key={item.email}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                      padding: "9px 12px",
                      borderRadius: 12,
                      border: `1px solid ${P.border}`,
                      background: "#FFF8FB",
                      fontSize: 13,
                    }}
                  >
                    <div>
                      <strong style={{ color: P.plum }}>{item.email}</strong>
                      <span style={{ color: P.soft, marginLeft: 8 }}>· {course.label} · {deck ? deck.title : "Tất cả bộ thẻ"}</span>
                    </div>
                    {isVerifiedAdmin && (
                      <button
                        type="button"
                        onClick={() => handleRevokeEmailAccess(item.email)}
                        style={{ padding: "4px 9px", borderRadius: 8, border: `1px solid ${P.border}`, background: P.white, color: "#A62626", fontSize: 11.5, cursor: "pointer" }}
                      >
                        Thu hồi
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {grantNotice && <div style={{ fontSize: 12.5, color: P.deep, fontWeight: 600 }}>{grantNotice}</div>}
          </div>
        </div>
      </div>
    </section>
  );

  const renderFlashcardSection = ({ requireStudentAuth = false } = {}) => {
    if (requireStudentAuth && !auth && !isVerifiedAdmin) {
      return (
        <section style={{ ...card, background: "#FFF9FC", display: "grid", gap: 10 }}>
          <strong style={{ fontSize: 16, color: P.plum }}>Bộ Flashcard dành cho học viên được cấp quyền</strong>
          <p style={{ margin: 0, fontSize: 13.5, color: P.soft }}>
            Bạn hãy nhập email đã được cấp quyền ở Trang chủ hoặc Đăng nhập học viên để xem bộ Flashcard được giao.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" onClick={() => go("home")} style={btnMain}>Nhập email ở Trang chủ</button>
            <button type="button" onClick={() => go("login")} style={btnSub}>Đăng nhập</button>
          </div>
        </section>
      );
    }

    const activeDeckObj = decks.find((d) => d.id === fcDeckFilter);

    return (
      <section style={{ ...card, background: "linear-gradient(180deg, #FFFFFF 0%, #FFF5F9 100%)", display: "grid", gap: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: P.deep, background: P.pastel, padding: "4px 10px", borderRadius: 999 }}>
              FLASHCARD TIẾNG TRUNG · {learnedCount}/{flashcards.length} ĐÃ THUỘC
            </span>
            <h2 style={{ margin: "10px 0 4px", fontFamily: '"Playfair Display", serif', fontSize: 26, color: P.plum }}>
              Tạo bộ Flashcard & Ôn tập
            </h2>
            <p style={{ margin: 0, color: P.soft, fontSize: 13.5 }}>
              {activeDeckObj ? `Đang xem bộ: ${activeDeckObj.title}` : "Đang xem tất cả bộ thẻ"} · Bấm thẻ để lật, 🔊 để nghe phát âm.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" onClick={handleShuffleFlashcards} style={btnSub}>Trộn thẻ</button>
          </div>
        </div>

        {/* Bộ lọc theo bộ thẻ */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => { setFcDeckFilter("ALL"); setFcIndex(0); setFcFlipped(false); }}
            style={{
              padding: "6px 14px",
              borderRadius: 999,
              border: `1px solid ${fcDeckFilter === "ALL" ? P.deep : P.pink}`,
              background: fcDeckFilter === "ALL" ? P.deep : P.white,
              color: fcDeckFilter === "ALL" ? P.white : P.ink,
              fontWeight: 600,
              fontSize: 12.5,
              cursor: "pointer",
            }}
          >
            Tất cả bộ ({flashcards.length})
          </button>
          {decks.map((d) => {
            const count = flashcards.filter((f) => f.deckId === d.id).length;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => { setFcDeckFilter(d.id); setFcIndex(0); setFcFlipped(false); }}
                style={{
                  padding: "6px 14px",
                  borderRadius: 999,
                  border: `1px solid ${fcDeckFilter === d.id ? P.deep : P.pink}`,
                  background: fcDeckFilter === d.id ? P.deep : P.white,
                  color: fcDeckFilter === d.id ? P.white : P.ink,
                  fontWeight: 600,
                  fontSize: 12.5,
                  cursor: "pointer",
                }}
              >
                {d.title} ({count})
              </button>
            );
          })}
        </div>

        {/* Thẻ lật 2 mặt */}
        {currentCard ? (
          <div style={{ display: "grid", gap: 12, maxWidth: 620, margin: "0 auto", width: "100%" }}>
            <div
              onClick={() => setFcFlipped((v) => !v)}
              style={{
                minHeight: 220,
                borderRadius: 24,
                padding: 28,
                cursor: "pointer",
                background: fcFlipped ? "linear-gradient(135deg, #FFF0F6 0%, #F4EEFF 100%)" : P.white,
                border: `1.5px solid ${P.pink}`,
                boxShadow: "0 12px 28px rgba(199,127,159,0.12)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                alignItems: "center",
                textAlign: "center",
              }}
            >
              <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12, color: P.soft }}>
                <span style={{ padding: "3px 10px", borderRadius: 999, background: P.pastel, color: P.availText, fontWeight: 700 }}>
                  {decks.find((d) => d.id === currentCard.deckId)?.title || currentCard.level}
                </span>
                <span>{fcFlipped ? "Mặt sau (bấm để lật)" : "Mặt trước (bấm để lật)"}</span>
              </div>

              {!fcFlipped ? (
                <div style={{ margin: "16px 0" }}>
                  <div style={{ fontFamily: '"Noto Serif SC", "Playfair Display", serif', fontSize: 52, color: P.plum, fontWeight: 500 }}>
                    {currentCard.hanzi}
                  </div>
                  <div style={{ fontSize: 13, color: P.soft, marginTop: 8 }}>Chạm vào thẻ để xem Pinyin & nghĩa</div>
                </div>
              ) : (
                <div style={{ margin: "12px 0", display: "grid", gap: 6 }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: P.plum }}>{currentCard.hanzi}</div>
                  <div style={{ fontSize: 16, fontStyle: "italic", color: P.deep }}>{currentCard.pinyin || "—"}</div>
                  <div style={{ fontSize: 18, fontWeight: 600, color: P.ink }}>{currentCard.meaning}</div>
                  {currentCard.example && (
                    <div style={{ fontSize: 13, color: P.soft, marginTop: 4 }}>Ví dụ: {currentCard.example}</div>
                  )}
                </div>
              )}

              <div style={{ fontSize: 11.5, color: P.soft }}>
                Thẻ {(fcIndex % filteredFlashcards.length) + 1} / {filteredFlashcards.length}
              </div>
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
              <button type="button" onClick={() => { setFcIndex((i) => (i - 1 + filteredFlashcards.length) % filteredFlashcards.length); setFcFlipped(false); }} style={btnSub}>← Thẻ trước</button>
              <button type="button" onClick={() => speakChinese(currentCard.hanzi)} style={btnSub}>🔊 Nghe</button>
              <button type="button" onClick={() => handleToggleLearned(currentCard.id)} style={btnSub}>{currentCard.learned ? "✓ Đã thuộc" : "Đánh dấu đã thuộc"}</button>
              <button type="button" onClick={() => { setFcIndex((i) => (i + 1) % filteredFlashcards.length); setFcFlipped(false); }} style={btnMain}>Tiếp theo →</button>
              <button type="button" onClick={() => handleDeleteFlashcard(currentCard.id)} style={{ ...btnSub, color: "#A62626" }}>Xóa thẻ</button>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: "center", color: P.soft, padding: 16 }}>Bộ thẻ này chưa có từ vựng nào.</div>
        )}

        {/* Tạo bộ Flashcard mới */}
        <form onSubmit={handleCreateDeck} style={{ padding: 16, borderRadius: 18, background: P.white, border: `1px solid ${P.border}`, display: "grid", gap: 10 }}>
          <strong style={{ fontSize: 14, color: P.plum }}>+ Tạo bộ Flashcard mới cho học viên</strong>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input
              required
              placeholder="Tên bộ thẻ (vd: HSK 3 - Bài 1–5 hoặc Lớp 1-1 Anh Minh)"
              value={newDeckTitle}
              onChange={(e) => setNewDeckTitle(e.target.value)}
              style={{ ...inp, flex: 1, minWidth: 220 }}
            />
            <select value={newDeckLevel} onChange={(e) => setNewDeckLevel(e.target.value)} style={{ ...inp, width: "auto" }}>
              <option value="HSK 1">HSK 1</option>
              <option value="HSK 2">HSK 2</option>
              <option value="HSK 3">HSK 3</option>
              <option value="HSK 4">HSK 4</option>
            </select>
            <button type="submit" style={btnSub}>Tạo bộ thẻ</button>
          </div>
        </form>

        {/* Thêm thẻ vào bộ Flashcard */}
        <form onSubmit={handleAddFlashcard} style={{ padding: 16, borderRadius: 18, background: P.white, border: `1px solid ${P.pink}`, display: "grid", gap: 10 }}>
          <strong style={{ fontSize: 14, color: P.plum }}>+ Thêm thẻ vào bộ Flashcard</strong>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
            <select value={fcTargetDeckId} onChange={(e) => setFcTargetDeckId(e.target.value)} style={inp}>
              {decks.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
            </select>
            <input required placeholder="Chữ Hán (vd: 老师)" value={fcHanzi} onChange={(e) => setFcHanzi(e.target.value)} style={inp} />
            <input placeholder="Pinyin (vd: lǎoshī)" value={fcPinyin} onChange={(e) => setFcPinyin(e.target.value)} style={inp} />
            <input required placeholder="Nghĩa tiếng Việt (vd: Giáo viên)" value={fcMeaning} onChange={(e) => setFcMeaning(e.target.value)} style={inp} />
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input placeholder="Câu ví dụ (tùy chọn)" value={fcExample} onChange={(e) => setFcExample(e.target.value)} style={{ ...inp, flex: 1, minWidth: 220 }} />
            <button type="submit" style={btnMain}>Thêm thẻ</button>
          </div>
          {fcNotice && <div style={{ fontSize: 13, color: P.deep, fontWeight: 600 }}>{fcNotice}</div>}
        </form>
      </section>
    );
  };

  const renderHomeLanding = () => (
    <div style={{ display: "grid", gap: 0 }}>
      {/* HERO */}
      <section
        style={{
          position: "relative",
          overflow: "hidden",
          background:
            "radial-gradient(circle at 12% 35%, rgba(220,236,245,0.75) 0%, rgba(220,236,245,0) 42%), radial-gradient(circle at 90% 18%, rgba(245,220,232,0.85) 0%, rgba(245,220,232,0) 45%), linear-gradient(180deg, #FFFFFF 0%, #FFF9FC 100%)",
          padding: "76px 24px 88px",
        }}
      >
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <div style={{ fontSize: 11, letterSpacing: 2.2, color: P.soft, fontWeight: 600, marginBottom: 18 }}>
            LỚP TIẾNG TRUNG · HSK 3.0
          </div>
          <h1 style={{ margin: 0, fontFamily: '"Playfair Display", serif', fontSize: "clamp(38px, 6.2vw, 64px)", lineHeight: 1.12, color: P.plum, fontWeight: 500, maxWidth: 680 }}>
            Chào mừng bạn đến với <em style={{ fontStyle: "italic", fontWeight: 400 }}>Lylia Chinese</em>
          </h1>
          <p style={{ margin: "22px 0 30px", color: P.soft, fontSize: 16, lineHeight: 1.75, maxWidth: 520 }}>
            Hành trình chinh phục tiếng Trung bắt đầu từ những bước nhỏ. Lylia Chinese đồng hành cùng bạn xây dựng nền tảng vững chắc, phát triển kỹ năng ngôn ngữ và tự tin sử dụng tiếng Trung.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <button
              type="button"
              onClick={scrollToHomePricing}
              style={{
                padding: "13px 26px",
                borderRadius: 999,
                border: "none",
                background: P.plum,
                color: P.white,
                fontWeight: 600,
                fontSize: 14,
                cursor: "pointer",
                boxShadow: "0 10px 24px rgba(91,74,87,0.18)",
              }}
            >
              Khám phá khóa học
            </button>
            <button
              type="button"
              onClick={() => go("schedule")}
              style={{
                padding: "13px 22px",
                borderRadius: 999,
                border: `1px solid ${P.pink}`,
                background: "rgba(255,255,255,0.85)",
                color: P.plum,
                fontWeight: 600,
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              Xem lịch học
            </button>
          </div>
        </div>
      </section>

      {/* SLOGAN */}
      <section style={{ background: P.white, padding: "88px 24px", textAlign: "center", borderTop: `1px solid #F7ECF1` }}>
        <div style={{ maxWidth: 780, margin: "0 auto" }}>
          <div style={{ fontSize: 11, letterSpacing: 2.6, color: P.soft, fontWeight: 600, marginBottom: 18 }}>SLOGAN</div>
          <div style={{ fontFamily: '"Noto Serif SC", "Playfair Display", serif', fontSize: "clamp(28px, 4.6vw, 46px)", color: P.plum, fontWeight: 500, letterSpacing: 1.5 }}>
            学好中文，遇见更好的自己。
          </div>
          <div style={{ marginTop: 18, fontSize: 14, color: P.soft, fontStyle: "italic" }}>
            Xué hǎo Zhōngwén, yùjiàn gèng hǎo de zìjǐ.
          </div>
          <div style={{ marginTop: 6, fontSize: 14, color: P.soft }}>
            Học tốt tiếng Trung, gặp gỡ phiên bản tốt hơn của chính mình.
          </div>
        </div>
      </section>

      {/* KHÓA HỌC & HỌC PHÍ */}
      <section id="home-pricing" style={{ background: "#FAF0F5", padding: "84px 24px" }}>
        <div style={{ maxWidth: 1020, margin: "0 auto" }}>
          <div style={{ fontSize: 11, letterSpacing: 2.2, color: P.soft, fontWeight: 600, marginBottom: 12 }}>
            KHÓA HỌC & HỌC PHÍ
          </div>
          <h2 style={{ margin: 0, fontFamily: '"Playfair Display", serif', fontSize: "clamp(28px, 4vw, 38px)", color: P.plum, fontWeight: 500 }}>
            Bốn cấp độ, một lộ trình rõ ràng
          </h2>
          <p style={{ margin: "10px 0 32px", color: P.soft, fontSize: 15 }}>
            Chọn lớp nhóm 3–5 người hoặc học riêng 1–1, theo từng cấp HSK hoặc gói liên cấp.
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(215px, 1fr))", gap: 16 }}>
            {COURSES.map((c) => (
              <div
                key={c.id}
                onClick={() => { setSelectedId(c.id); go("register-course"); }}
                style={{
                  background: P.white,
                  borderRadius: 20,
                  padding: "24px 22px",
                  border: `1px solid ${P.border}`,
                  boxShadow: "0 10px 28px rgba(199,127,159,0.08)",
                  cursor: "pointer",
                  display: "grid",
                  gap: 14,
                }}
              >
                <div>
                  <div style={{ fontFamily: '"Playfair Display", serif', fontSize: 22, color: P.plum, fontWeight: 500 }}>{c.label}</div>
                  <div style={{ fontSize: 12, color: P.soft, marginTop: 4 }}>{c.edition}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: P.soft }}>Nhóm 3–5 người</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: P.plum, marginTop: 2 }}>{feeShort(c.groupFee)}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: P.soft }}>Học riêng 1–1</div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: P.ink, marginTop: 2 }}>{feeShort(c.oneFee)}</div>
                </div>
              </div>
            ))}
          </div>

          <div
            onClick={() => { setSelectedId(COMBO.id); go("register-course"); }}
            style={{
              marginTop: 18,
              borderRadius: 20,
              padding: "26px 30px",
              background: "linear-gradient(90deg, #F3DFE9 0%, #ECD5E1 100%)",
              border: `1px solid ${P.pink}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 18,
              cursor: "pointer",
            }}
          >
            <div>
              <div style={{ fontFamily: '"Playfair Display", serif', fontSize: 22, color: P.plum, fontWeight: 500 }}>
                {COMBO.label}
              </div>
              <div style={{ fontSize: 13, color: P.soft, marginTop: 4 }}>
                {COMBO.breakdown}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
              <span style={{ fontSize: 24, fontWeight: 700, color: P.plum }}>{feeShort(COMBO.groupFee)}</span>
              <span style={{ fontSize: 12, color: P.soft }}>nhóm 3–5</span>
              <span style={{ color: P.pink }}>·</span>
              <span style={{ fontSize: 20, fontWeight: 600, color: P.ink }}>{feeShort(COMBO.oneFee)}</span>
              <span style={{ fontSize: 12, color: P.soft }}>1–1</span>
            </div>
          </div>
        </div>
      </section>

      {/* CẤP QUYỀN EMAIL & BỘ FLASHCARD NGAY TRANG ĐẦU */}
      {renderEmailAccessSection()}

      {/* MỘT CHÚT TIẾNG TRUNG */}
      <section style={{ background: "#F7EDF2", padding: "84px 24px", borderTop: `1px solid #EFE1E8` }}>
        <div style={{ maxWidth: 1020, margin: "0 auto" }}>
          <div style={{ fontSize: 11, letterSpacing: 2.2, color: P.soft, fontWeight: 600, marginBottom: 12 }}>
            MỘT CHÚT TIẾNG TRUNG
          </div>
          <h2 style={{ margin: 0, fontFamily: '"Playfair Display", serif', fontSize: "clamp(28px, 4vw, 38px)", color: P.plum, fontWeight: 500 }}>
            Chữ Hán, pinyin và nghĩa tiếng Việt — luôn rõ ràng
          </h2>
          <p style={{ margin: "10px 0 32px", color: P.soft, fontSize: 15 }}>
            Vài từ minh họa cách bài học được trình bày, không phải giáo trình chính thức.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
            {SAMPLE_WORDS.map((w) => (
              <div
                key={w.hanzi}
                onClick={() => speakChinese(w.hanzi)}
                style={{
                  background: P.white,
                  borderRadius: 20,
                  padding: "28px 20px",
                  textAlign: "center",
                  border: `1px solid ${P.border}`,
                  boxShadow: "0 8px 24px rgba(199,127,159,0.06)",
                  cursor: "pointer",
                }}
              >
                <div style={{ fontFamily: '"Noto Serif SC", "Playfair Display", serif', fontSize: 34, color: P.plum, fontWeight: 500 }}>
                  {w.hanzi}
                </div>
                <div style={{ marginTop: 10, fontSize: 14, color: P.soft, fontStyle: "italic" }}>{w.pinyin}</div>
                <div style={{ marginTop: 4, fontSize: 13, color: P.ink }}>{w.meaning}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: "#F4E8EE", borderTop: `1px solid ${P.border}`, padding: "28px 24px" }}>
        <div style={{ maxWidth: 1020, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ fontFamily: '"Playfair Display", serif', fontSize: 13, letterSpacing: 2.2, color: P.plum }}>LYLIA CHINESE</div>
            <div style={{ fontSize: 11, color: P.soft, marginTop: 2 }}>莉莉中文</div>
          </div>
          <div style={{ textAlign: "right", fontSize: 12, color: P.soft }}>
            <div style={{ color: P.plum, fontWeight: 500 }}>学好中文，遇见更好的自己。</div>
            <div>Học tốt tiếng Trung, gặp gỡ phiên bản tốt hơn của chính mình.</div>
          </div>
        </div>
      </footer>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(180deg, ${P.bg} 0%, ${P.pastel} 45%, ${P.bg} 100%)`, color: P.ink, fontFamily: '"Be Vietnam Pro", sans-serif' }}>
      <header style={{ position: "sticky", top: 0, zIndex: 20, background: "rgba(255,255,255,0.92)", backdropFilter: "blur(8px)", borderBottom: `1px solid ${P.border}` }}>
        <div style={{ maxWidth: 1040, margin: "0 auto", padding: "12px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <button type="button" onClick={() => go("home")} style={{ background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
            <div style={{ fontFamily: '"Playfair Display", serif', fontSize: 15, letterSpacing: 2, color: P.plum, fontWeight: 600 }}>LYLIA CHINESE</div>
            <div style={{ fontSize: 10, color: P.soft }}>莉莉中文</div>
          </button>
          <nav style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {NAV.map(([r, l]) => (
              <button key={r} type="button" onClick={() => go(r)} style={{ padding: "7px 12px", borderRadius: 999, border: "none", cursor: "pointer", background: route === r ? P.pastel : "transparent", color: route === r ? P.plum : P.soft, fontWeight: route === r ? 600 : 500, fontSize: 13 }}>{l}</button>
            ))}
            {isVerifiedAdmin && (
              <>
                <button type="button" onClick={() => go("admin-tuition")} style={{ padding: "7px 12px", borderRadius: 999, border: `1px solid ${P.deep}`, background: route === "admin-tuition" ? P.deep : "#FFF0F6", color: route === "admin-tuition" ? P.white : P.deep, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Học phí</button>
                <button type="button" onClick={() => go("admin-planner")} style={{ padding: "7px 12px", borderRadius: 999, border: `1px solid ${P.deep}`, background: route === "admin-planner" ? P.deep : "#FFF0F6", color: route === "admin-planner" ? P.white : P.deep, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Sổ lịch Admin</button>
              </>
            )}
            <button type="button" onClick={() => go(auth ? "portal" : "login")} style={{ ...btnSub, padding: "7px 13px", borderRadius: 999, fontSize: 13 }}>{auth ? "Học viên" : "Đăng nhập"}</button>
          </nav>
        </div>
      </header>

      {route === "home" ? (
        <main>{renderHomeLanding()}</main>
      ) : (
        <main style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 20px 64px", display: "grid", gap: 22 }}>
          {route === "schedule" && renderScheduleSection()}
          {route === "admin-planner" && renderAdminPlannerPage()}
          {route === "admin-tuition" && renderAdminTuitionPage()}

          {route === "courses" && (
            <section style={{ display: "grid", gap: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14 }}>
                {COURSES.map((c) => (
                  <div key={c.id} style={card}>
                    <strong style={{ color: P.deep, fontSize: 18 }}>{c.label}</strong>
                    <div style={{ fontSize: 13, color: P.soft }}>{c.edition}</div>
                    <p style={{ fontSize: 14, color: P.soft }}>{c.sum}</p>
                    <div style={{ fontSize: 13, marginBottom: 10 }}>Nhóm: <b>{feeShort(c.groupFee)}</b> · 1–1: <b>{feeShort(c.oneFee)}</b></div>
                    <button type="button" onClick={() => go("course", c.id)} style={btnMain}>Xem chi tiết</button>
                  </div>
                ))}
              </div>
              <div style={{ ...card, background: "#F3DFE9", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                <div>
                  <strong style={{ fontSize: 18, color: P.plum }}>{COMBO.label}</strong>
                  <div style={{ fontSize: 13, color: P.soft }}>{COMBO.breakdown}</div>
                </div>
                <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                  <span>Nhóm 3–5: <b>{feeShort(COMBO.groupFee)}</b> · 1–1: <b>{feeShort(COMBO.oneFee)}</b></span>
                  <button type="button" onClick={() => { setSelectedId(COMBO.id); go("register-course"); }} style={btnMain}>Đăng ký gói</button>
                </div>
              </div>
            </section>
          )}

          {route === "course" && (
            <section style={card}>
              <h1 style={{ margin: "0 0 8px", fontFamily: '"Playfair Display", serif' }}>{detail.label} ({detail.edition})</h1>
              <p style={{ color: P.soft }}>{detail.sum}</p>
              <div style={{ marginBottom: 14 }}>Nhóm 3–5: <b>{vnd(detail.groupFee)}</b> · 1:1: <b>{vnd(detail.oneFee)}</b></div>
              <button type="button" onClick={() => { setSelectedId(detail.id); go("register-course"); }} style={btnMain}>Đăng ký {detail.label}</button>
            </section>
          )}

          {route === "tutor" && (
            <div style={{ display: "grid", gap: 22 }}>
              <section style={card}>
                <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                  {avatarOk && <img src="/lylia-avatar.jpg" alt="Gia sư Lylia" onError={() => setAvatarOk(false)} style={{ width: 92, height: 92, objectFit: "cover", borderRadius: "50%", border: `2px solid ${P.pink}` }} />}
                  <div>
                    <h1 style={{ margin: "0 0 6px", fontFamily: '"Playfair Display", serif', color: P.plum }}>Giới thiệu gia sư</h1>
                    <p style={{ color: P.soft, margin: 0 }}>LYLIA CHINESE · Đồng hành từ HSK1 đến HSK4 · Tạo bộ Flashcard & ôn tập trực tiếp.</p>
                  </div>
                </div>
              </section>
              {renderFlashcardSection({ requireStudentAuth: false })}
            </div>
          )}

          {route === "materials" && (
            <section style={{ ...card, display: "grid", gap: 18, background: "linear-gradient(180deg, #FFFFFF 0%, #FFF6FA 100%)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                <div>
                  <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: P.deep, background: P.pastel, padding: "4px 10px", borderRadius: 999 }}>LYLIA CHINESE · NOTION PUBLIC</span>
                  <h1 style={{ margin: "8px 0 4px", fontFamily: '"Playfair Display", serif', fontSize: 28 }}>Kho học liệu & Bài tập</h1>
                  <p style={{ margin: 0, color: P.soft, fontSize: 13 }}>Nhúng trực tiếp Notion Public; nếu trình duyệt chặn iframe, bấm nút mở tab mới.</p>
                </div>
                <a href={NOTION_PUBLIC_URL} target="_blank" rel="noreferrer" style={btnMain}>Mở Notion Public</a>
              </div>

              <div style={{ borderRadius: 18, overflow: "hidden", border: `1px solid ${P.pink}`, background: P.white }}>
                <iframe
                  src={NOTION_PUBLIC_URL}
                  title="Lylia Chinese Notion Public"
                  width="100%"
                  height="600"
                  frameBorder="0"
                  allowFullScreen
                  style={{ display: "block", border: 0 }}
                />
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {HSK_HUBS.map((h) => (
                  <button key={h.level} type="button" onClick={() => setSelectedHubLevel(h.level)} style={{ padding: "8px 16px", borderRadius: 999, border: `1px solid ${selectedHubLevel === h.level ? P.deep : P.pink}`, background: selectedHubLevel === h.level ? P.deep : P.white, color: selectedHubLevel === h.level ? P.white : P.ink, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>{h.level}</button>
                ))}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14 }}>
                <div style={{ padding: 18, borderRadius: 18, background: P.white, border: `1px solid ${P.border}`, display: "grid", gap: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: P.deep }}>SLIDE BÀI GIẢNG</span>
                  <strong style={{ fontSize: 15 }}>{activeHub.level} · {activeHub.title}</strong>
                  <span style={{ fontSize: 13, color: P.soft }}>{activeHub.slideNote}</span>
                </div>
                <div style={{ padding: 18, borderRadius: 18, background: P.white, border: `1px solid ${P.border}`, display: "grid", gap: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: P.deep }}>BÀI TẬP & ĐÁP ÁN</span>
                  <strong style={{ fontSize: 15 }}>Luyện theo kỹ năng</strong>
                  <span style={{ fontSize: 13, color: P.soft }}>{activeHub.exerciseNote}</span>
                </div>
                <div style={{ padding: 18, borderRadius: 18, background: P.white, border: `1px solid ${P.border}`, display: "grid", gap: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: P.deep }}>ĐỀ THI & DẠNG ĐỀ</span>
                  <strong style={{ fontSize: 15 }}>Bộ đề kiểm tra</strong>
                  <span style={{ fontSize: 13, color: P.soft }}>{activeHub.examNote}</span>
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, padding: 16, borderRadius: 16, background: P.white, border: `1px solid ${P.pink}` }}>
                <div style={{ fontSize: 13, color: P.soft }}>Cần xem thư mục Drive cũ? <a href={`https://drive.google.com/drive/folders/${PUBLIC_DRIVE_ID}`} target="_blank" rel="noreferrer" style={{ color: P.deep, fontWeight: 600 }}>Mở Google Drive chung</a></div>
                <a href={NOTION_PUBLIC_URL} target="_blank" rel="noreferrer" style={btnSub}>Vào trang Notion {activeHub.level}</a>
              </div>
            </section>
          )}

          {route === "register-course" && (
            <section style={card}>
              <h1 style={{ margin: "0 0 8px", fontFamily: '"Playfair Display", serif' }}>Đăng ký khóa học</h1>
              <form onSubmit={onSubmitCourse} style={{ display: "grid", gap: 12 }}>
                <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} style={inp}>{ALL.map((c) => <option key={c.id} value={c.id}>{c.label} ({c.sessions} buổi)</option>)}</select>
                <select value={mode} onChange={(e) => setMode(e.target.value)} style={inp}><option value="group">Nhóm 3–5 người</option><option value="one">1:1</option></select>
                <div style={{ fontSize: 13, color: P.deep, fontWeight: 600 }}>Học phí dự kiến: {vnd(fee)}</div>
                <input required placeholder="Họ và tên" value={name} onChange={(e) => setName(e.target.value)} style={inp} />
                <input required type="tel" placeholder="Số điện thoại / Zalo" value={phone} onChange={(e) => setPhone(e.target.value)} style={inp} />
                <input type="email" placeholder="Email (tùy chọn)" value={email} onChange={(e) => setEmail(e.target.value)} style={inp} />
                <input placeholder="Ghi chú" value={note} onChange={(e) => setNote(e.target.value)} style={inp} />
                <div style={{ display: "grid", gap: 8, padding: 12, borderRadius: 14, border: `1px solid ${P.border}`, background: "#FFF8FB" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                    <strong style={{ fontSize: 13 }}>Chọn ca học (tối đa 3 ca/tuần) · Đã chọn: {selectedCourseShiftIds.length}/3</strong>
                    <div style={{ display: "flex", gap: 6 }}>
                      {courseShiftHistory.length > 0 && <button type="button" onClick={undoCourseShift} style={{ padding: "4px 10px", borderRadius: 999, border: `1px solid ${P.border}`, background: P.white, fontSize: 12, cursor: "pointer" }}>Hoàn tác</button>}
                      {selectedCourseShiftIds.length > 0 && <button type="button" onClick={clearCourseShifts} style={{ padding: "4px 10px", borderRadius: 999, border: `1px solid ${P.pink}`, background: P.white, fontSize: 12, cursor: "pointer" }}>Bỏ chọn tất cả</button>}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {DAYS.map((d) => <button key={d.id} type="button" onClick={() => setActiveDay(d.id)} style={{ padding: "5px 10px", borderRadius: 999, border: `1px solid ${activeDay === d.id ? P.deep : P.border}`, background: activeDay === d.id ? P.deep : P.white, color: activeDay === d.id ? P.white : P.ink, fontSize: 12, cursor: "pointer" }}>{d.label}</button>)}
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {(scheduleByDay[activeDay] || []).map((s) => {
                      const isBooked = s.status !== "available";
                      const isPicked = selectedCourseShiftIds.includes(s.id);
                      const isMaxed = !isPicked && selectedCourseShiftIds.length >= 3;
                      return (
                        <button key={s.id} type="button" disabled={isBooked || isMaxed} onClick={() => toggleCourseShift(s.id)} style={{ padding: "7px 11px", borderRadius: 12, border: `1px solid ${isBooked ? P.border : isPicked ? P.deep : P.pink}`, background: isBooked ? P.bookedBg : isPicked ? P.pastel : P.white, color: isBooked ? P.bookedText : P.ink, fontSize: 12, cursor: isBooked || isMaxed ? "not-allowed" : "pointer", opacity: isMaxed ? 0.55 : 1 }}>
                          {isBooked ? "🔒 " : isPicked ? "✓ " : ""}{s.name} ({s.start}–{s.end})
                        </button>
                      );
                    })}
                  </div>
                </div>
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
                <input required placeholder="Email đã cấp quyền hoặc mã học viên (vd: LYLIA-HSK1-N01)" value={loginCode} onChange={(e) => setLoginCode(e.target.value)} style={inp} />
                <button type="submit" style={btnMain}>Vào khu vực học tập</button>
              </form>
              {loginErr && <p style={{ color: "#A62626" }}>{loginErr}</p>}
            </section>
          )}

          {route === "portal" && (
            <div style={{ display: "grid", gap: 22 }}>
              <section style={{ ...card, display: "grid", gap: 16, background: "linear-gradient(180deg, #FFFFFF 0%, #FFF6FA 100%)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <h1 style={{ margin: 0, fontFamily: '"Playfair Display", serif' }}>Khu vực học tập</h1>
                    {auth && <p style={{ margin: "4px 0 0" }}>Quyền: <b>{auth.code}</b> · Khóa: <b>{auth.course.label}</b></p>}
                  </div>
                  {auth && <a href={NOTION_STUDENT_URL} target="_blank" rel="noreferrer" style={btnMain}>Mở Notion bài tập</a>}
                </div>
                {auth ? (
                  <div style={{ padding: 18, borderRadius: 18, background: P.white, border: `1px solid ${P.pink}`, display: "grid", gap: 8 }}>
                    <strong>Học liệu & Bài tập riêng cho {auth.course.label}</strong>
                    <span style={{ fontSize: 13, color: P.soft }}>Bấm <b>Mở Notion bài tập</b> để xem trọn vẹn trang học viên ở tab sáng, hoặc mở thư mục Drive riêng bên dưới.</span>
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 4 }}>
                      <a href={NOTION_STUDENT_URL} target="_blank" rel="noreferrer" style={btnMain}>Mở Notion bài tập</a>
                      <a href={`https://drive.google.com/drive/folders/${PRIVATE_DRIVE_ID}`} target="_blank" rel="noreferrer" style={btnSub}>Mở Drive học viên</a>
                    </div>
                  </div>
                ) : (
                  <button type="button" onClick={() => go("login")} style={btnMain}>Đăng nhập học viên</button>
                )}
              </section>

              {renderFlashcardSection({ requireStudentAuth: true })}
            </div>
          )}
        </main>
      )}
    </div>
  );
}
