import React, { useEffect, useMemo, useState } from "react";

const P = {
  bg: "#FFF9FC",
  roseBg: "#FFF0F6",
  pastel: "#FDE2EE",
  pink: "#F3B6D0",
  deep: "#C85A8A",
  plum: "#4A233A",
  ink: "#361B2C",
  soft: "#7D556C",
  white: "#FFFFFF",
  border: "#F2D5E3",
  availBg: "#E6F6EC",
  availText: "#1E6F43",
  bookedBg: "#F3ECEF",
  bookedText: "#6E5A65",
  waitBg: "#FFF4D6",
  waitText: "#8A5A00",
};

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || "https://sbuiezdkmvayorxyekij.supabase.co";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
const ZALO_PHONE = import.meta.env.VITE_ZALO_PHONE || "0395194601";
const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || "";
const ADMIN_API_URL = "/api";

const STUDENT_SESSION_KEY = "lylia_student_session_v1";
const TRIAL_QUOTA = 5;

const NOTION_PUBLIC_URL =
  import.meta.env.VITE_NOTION_PUBLIC_URL || "https://www.notion.so";
const NOTION_STUDENT_URL =
  import.meta.env.VITE_NOTION_STUDENT_URL || "https://www.notion.so";
const PUBLIC_DRIVE_ID = import.meta.env.VITE_PUBLIC_DRIVE_ID || "";
const PRIVATE_DRIVE_ID = import.meta.env.VITE_PRIVATE_DRIVE_ID || "";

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

const COURSES = [
  {
    id: "hsk1",
    label: "HSK 1",
    edition: "HSK 3.0",
    sessions: 15,
    groupFee: 1800000,
    oneFee: 2430000,
    sum: "Làm quen phát âm, thanh điệu, chữ Hán cơ bản và giao tiếp日常.",
  },
  {
    id: "hsk2",
    label: "HSK 2",
    edition: "HSK 3.0",
    sessions: 20,
    groupFee: 2300000,
    oneFee: 3100000,
    sum: "Mở rộng từ vựng, mẫu câu kể chuyện và xử lý tình huống quen thuộc.",
  },
  {
    id: "hsk3",
    label: "HSK 3",
    edition: "HSK 3.0",
    sessions: 35,
    groupFee: 3500000,
    oneFee: 4700000,
    sum: "Diễn đạt mạch lạc, đọc hiểu đoạn ngắn và chuẩn bị nền tảng thi cử.",
  },
  {
    id: "hsk4",
    label: "HSK 4",
    edition: "HSK 3.0",
    sessions: 45,
    groupFee: 4500000,
    oneFee: 6100000,
    sum: "Phản xạ thảo luận, ngữ pháp nâng cao và luyện đề sát chuẩn.",
  },
];

const COMBO = {
  id: "combo-1-3",
  label: "Combo HSK 1–3",
  sessions: 70,
  groupFee: 6500000,
  oneFee: 9200000,
  breakdown: "Lộ trình liền mạch HSK 1 + HSK 2 + HSK 3 (70 buổi).",
};

const ALL = [...COURSES, COMBO];

const DEFAULT_SESSIONS_BY_LEVEL = {
  HSK1: 15,
  HSK2: 15,
  HSK3: 20,
  HSK4: 20,
};

const SUBJECT_OPTIONS = ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "Toán 8", "Toán 11"];

const HSK_LEVELS = ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6"];

const INITIAL_DECKS = [
  { id: "deck-hsk1-b1", level: "HSK 1", unit: "Bài 1", title: "Bài 1 · Chào hỏi" },
  { id: "deck-hsk2-b1", level: "HSK 2", unit: "Bài 1", title: "Bài 1 · Đời sống" },
  { id: "deck-hsk3-b1", level: "HSK 3", unit: "Bài 1", title: "Bài 1 · Giao tiếp" },
  { id: "deck-hsk4-b1", level: "HSK 4", unit: "Bài 1", title: "Bài 1 · Thảo luận" },
];

const INITIAL_FLASHCARDS = [
  {
    id: "fc-1",
    deckId: "deck-hsk1-b1",
    hanzi: "你好",
    pinyin: "nǐ hǎo",
    meaning: "Xin chào",
    level: "HSK 1",
    example: "你好，我是莉莉。",
    learned: false,
  },
  {
    id: "fc-2",
    deckId: "deck-hsk1-b1",
    hanzi: "谢谢",
    pinyin: "xiè xie",
    meaning: "Cảm ơn",
    level: "HSK 1",
    example: "谢谢你的帮助。",
    learned: true,
  },
];

const SAMPLE_WORDS = [
  { hanzi: "你好", pinyin: "nǐ hǎo", meaning: "Xin chào" },
  { hanzi: "学习", pinyin: "xué xí", meaning: "Học tập" },
  { hanzi: "进步", pinyin: "jìn bù", meaning: "Tiến bộ" },
  { hanzi: "加油", pinyin: "jiā yóu", meaning: "Cố lên" },
];

const HSK_HUBS = [
  {
    level: "HSK 1",
    title: "Nền tảng phát âm & giao tiếp",
    slideNote: "Thanh điệu, nét cơ bản, mẫu câu giới thiệu.",
    exerciseNote: "Nghe chọn hình, điền Pinyin, dịch câu ngắn.",
    examNote: "Đề mô phỏng HSK 1 (3.0) + đáp án.",
  },
  {
    level: "HSK 2",
    title: "Mở rộng tình huống hằng ngày",
    slideNote: "Thời gian, mua sắm, hỏi đường, kể chuyện.",
    exerciseNote: "Sắp xếp câu, đọc hiểu đoạn hội thoại.",
    examNote: "Đề kiểm tra định kỳ + file nghe.",
  },
  {
    level: "HSK 3",
    title: "Diễn đạt mạch lạc",
    slideNote: "Phó từ, bổ ngữ kết quả, liên từ phổ biến.",
    exerciseNote: "Viết đoạn ngắn, tóm tắt ý chính.",
    examNote: "Bộ đề luyện phản xạ HSK 3.",
  },
  {
    level: "HSK 4",
    title: "Thảo luận & luyện đề",
    slideNote: "Cấu trúc trang trọng, phân biệt từ đồng nghĩa.",
    exerciseNote: "Đọc hiểu dài, sửa lỗi câu.",
    examNote: "Đề thi thử bấm giờ.",
  },
];

const NAV = [
  ["home", "Trang chủ"],
  ["courses", "Khóa học"],
  ["schedule", "Lịch học"],
  ["flashcards", "Flashcard"],
  ["materials", "Học liệu"],
  ["tutor", "Gia sư"],
  ["register-course", "Đăng ký"],
];

function vnd(n) {
  return `${Number(n || 0).toLocaleString("vi-VN")}đ`;
}

function feeShort(n) {
  const val = Number(n || 0);
  if (val >= 1000000) {
    const tr = val / 1000000;
    return `${Number.isInteger(tr) ? tr : tr.toFixed(1)}tr`;
  }
  return vnd(val);
}

function speakChinese(text) {
  if (typeof window === "undefined" || !window.speechSynthesis || !text) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "zh-CN";
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  } catch {}
}

function localPinyinFromHanzi(hanzi) {
  const map = {
    你: "nǐ",
    好: "hǎo",
    谢: "xiè",
    学: "xué",
    习: "xí",
    中: "zhōng",
    文: "wén",
    老: "lǎo",
    师: "shī",
    再: "zài",
    见: "jiàn",
  };
  const chars = [...String(hanzi || "").trim()];
  if (!chars.length) return "";
  return chars.map((ch) => map[ch] || ch).join(" ");
}

function createBulkRow() {
  return {
    id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    hanzi: "",
    pinyin: "",
    pinyinManual: false,
    meaning: "",
    example: "",
  };
}

function getIsoWeek(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}

function getMondayOfWeek(year, week) {
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const dayNum = jan4.getUTCDay() || 7;
  const monday1 = new Date(jan4);
  monday1.setUTCDate(jan4.getUTCDate() - dayNum + 1);
  const target = new Date(monday1);
  target.setUTCDate(monday1.getUTCDate() + (week - 1) * 7);
  return new Date(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate());
}

function formatShortDate(dt) {
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}`;
}

function getCoursePastel(levelKey) {
  const k = String(levelKey || "").toUpperCase();
  if (k.includes("HSK1") || k.includes("HSK 1")) return { bg: "#FFF0F6", badgeBg: "#FDE2EE", text: "#9C2D62" };
  if (k.includes("HSK2") || k.includes("HSK 2")) return { bg: "#F4F0FF", badgeBg: "#E6DFFF", text: "#5B3FA6" };
  if (k.includes("HSK3") || k.includes("HSK 3")) return { bg: "#EEF8F3", badgeBg: "#D7F0E3", text: "#1E6F43" };
  if (k.includes("HSK4") || k.includes("HSK 4")) return { bg: "#FFF6E8", badgeBg: "#FDE6C4", text: "#8A5A00" };
  return { bg: "#F7F3F8", badgeBg: "#EADCEB", text: "#5A365D" };
}

function buildDefaultScheduleMap() {
  const map = {};
  for (const d of DAYS) {
    map[d.id] = BASE_SHIFTS.map((s) => ({
      id: `${d.id}-${s.id}`,
      baseId: s.id,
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

export default function App() {
  const [route, setRoute] = useState("home");
  const [selectedId, setSelectedId] = useState("hsk1");
  const [mode, setMode] = useState("group");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  // Student session
  const [auth, setAuth] = useState(() => {
    try {
      const raw = sessionStorage.getItem(STUDENT_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed?.verified) return null;
      const course = ALL.find((c) => c.id === parsed.courseId) || COURSES[0];
      return { ...parsed, course };
    } catch {
      return null;
    }
  });

  // Admin session
  const [adminToken, setAdminToken] = useState(() => {
    try {
      return sessionStorage.getItem("lylia_admin_token") || "";
    } catch {
      return "";
    }
  });
  const [adminRefreshToken, setAdminRefreshToken] = useState(() => {
    try {
      return sessionStorage.getItem("lylia_admin_refresh") || "";
    } catch {
      return "";
    }
  });
  const [adminEmailLogged, setAdminEmailLogged] = useState(() => {
    try {
      return sessionStorage.getItem("lylia_admin_email") || "";
    } catch {
      return "";
    }
  });
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminEmailInput, setAdminEmailInput] = useState("");
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [adminLoginErr, setAdminLoginErr] = useState("");
  const [adminLoggingIn, setAdminLoggingIn] = useState(false);
  const [adminEditMode, setAdminEditMode] = useState(false);
  const [savingShiftId, setSavingShiftId] = useState("");
  const [lastAdminShiftChange, setLastAdminShiftChange] = useState(null);

  const isVerifiedAdmin = Boolean(adminToken && adminEmailLogged);

  // Schedule & waitlist
  const [activeDay, setActiveDay] = useState(1);
  const [scheduleByDay, setScheduleByDay] = useState(buildDefaultScheduleMap);
  const [syncStatus, setSyncStatus] = useState("Đang đồng bộ");
  const [waitlist, setWaitlist] = useState([]);
  const [trialWaitlist, setTrialWaitlist] = useState([]);
  const [selectedShift, setSelectedShift] = useState(null);
  const [shiftCourse, setShiftCourse] = useState("HSK1");
  const [shiftClassType, setShiftClassType] = useState("group");
  const [shiftFormat, setShiftFormat] = useState("Online");
  const [backupShiftIds, setBackupShiftIds] = useState([]);
  const [shiftName, setShiftName] = useState("");
  const [shiftPhone, setShiftPhone] = useState("");
  const [shiftNote, setShiftNote] = useState("");
  const [shiftNotice, setShiftNotice] = useState("");
  const [shiftNoticeOk, setShiftNoticeOk] = useState(true);
  const [submittingShift, setSubmittingShift] = useState(false);

  // Course registration
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [selectedCourseShiftIds, setSelectedCourseShiftIds] = useState([]);
  const [courseShiftHistory, setCourseShiftHistory] = useState([]);
  const [msg, setMsg] = useState("");
  const [msgOk, setMsgOk] = useState(false);
  const [busy, setBusy] = useState(false);

  // Student login
  const [loginEmail, setLoginEmail] = useState("");
  const [loginCode, setLoginCode] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);

  // Email access
  const [allowedEmails, setAllowedEmails] = useState([]);
  const [grantEmailInput, setGrantEmailInput] = useState("");
  const [grantCourseId, setGrantCourseId] = useState("hsk1");
  const [grantDeckId, setGrantDeckId] = useState("ALL");
  const [grantNotice, setGrantNotice] = useState("");
  const [studentCheckEmail, setStudentCheckEmail] = useState("");
  const [studentCheckCode, setStudentCheckCode] = useState("");
  const [studentCheckStatus, setStudentCheckStatus] = useState(null);
  const [checkingStudent, setCheckingStudent] = useState(false);

  // Flashcards
  const [decks, setDecks] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("lylia_decks_v1") || "null");
      return Array.isArray(saved) && saved.length ? saved : INITIAL_DECKS;
    } catch {
      return INITIAL_DECKS;
    }
  });
  const [flashcards, setFlashcards] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("lylia_flashcards_v1") || "null");
      return Array.isArray(saved) && saved.length ? saved : INITIAL_FLASHCARDS;
    } catch {
      return INITIAL_FLASHCARDS;
    }
  });
  const [fcLevelFilter, setFcLevelFilter] = useState("ALL");
  const [fcDeckFilter, setFcDeckFilter] = useState("ALL");
  const [fcTargetDeckId, setFcTargetDeckId] = useState("deck-hsk1-b1");
  const [fcMode, setFcMode] = useState("bulk");
  const [fcIndex, setFcIndex] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);
  const [fcHanzi, setFcHanzi] = useState("");
  const [fcPinyin, setFcPinyin] = useState("");
  const [fcPinyinManual, setFcPinyinManual] = useState(false);
  const [fcMeaning, setFcMeaning] = useState("");
  const [fcExample, setFcExample] = useState("");
  const [fcNotice, setFcNotice] = useState("");
  const [newDeckLevel, setNewDeckLevel] = useState("HSK 1");
  const [newDeckUnit, setNewDeckUnit] = useState("Bài 2");
  const [newDeckTitle, setNewDeckTitle] = useState("");
  const [bulkRows, setBulkRows] = useState(() => [
    createBulkRow(),
    createBulkRow(),
    createBulkRow(),
    createBulkRow(),
    createBulkRow(),
  ]);

  // Tuition
const [tuitionRecords, setTuitionRecords] = useState(() => {
    try {
      const raw = localStorage.getItem("lylia_tuition_records_v1");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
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
  const [newStudentTotalFee, setNewStudentTotalFee] = useState("1500000");
  const [newStudentPaidFee, setNewStudentPaidFee] = useState("0");
  const [newStudentSessionsTotal, setNewStudentSessionsTotal] = useState("15");
  const [newStudentSessionsPerWeek, setNewStudentSessionsPerWeek] = useState("2");
  const [newStudentFeePerSession, setNewStudentFeePerSession] = useState("150000");
  const [newStudentCycleLabel, setNewStudentCycleLabel] = useState("Đợt 1/2");
  const [newStudentNote, setNewStudentNote] = useState("");

  // Planner
  const nowDate = new Date();
  const [plannerYear, setPlannerYear] = useState(nowDate.getFullYear());
  const [plannerWeek, setPlannerWeek] = useState(getIsoWeek(nowDate));
  const [plannerNotes, setPlannerNotes] = useState({});
  const [editingCellKey, setEditingCellKey] = useState("");
  const [draftStudents, setDraftStudents] = useState("");
  const [draftLevel, setDraftLevel] = useState("HSK1");
  const [draftStatus, setDraftStatus] = useState("Đang học");
  const [draftMemo, setDraftMemo] = useState("");
  const [plannerSavedNotice, setPlannerSavedNotice] = useState("");

  // Misc UI
  const [selectedHubLevel, setSelectedHubLevel] = useState("HSK 1");
  const [notionLightTint, setNotionLightTint] = useState(true);
  const [avatarOk, setAvatarOk] = useState(true);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("lylia_decks_v1", JSON.stringify(decks));
    } catch {}
  }, [decks]);

  useEffect(() => {
    try {
      localStorage.setItem("lylia_flashcards_v1", JSON.stringify(flashcards));
    } catch {}
  }, [flashcards]);

  async function syncFlashcardsToServer(nextDecks, nextCards) {
    try {
      localStorage.setItem("lylia_decks_v1", JSON.stringify(nextDecks));
      localStorage.setItem("lylia_flashcards_v1", JSON.stringify(nextCards));
    } catch {}

    if (!isVerifiedAdmin || !adminToken) return;
    try {
      const res = await fetch(`${ADMIN_API_URL}/flashcards`, {
        method: "PUT",
        headers: adminHeaders(),
        body: JSON.stringify({ decks: nextDecks, cards: nextCards }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        console.warn("Đồng bộ flashcards lỗi:", err?.error || res.status);
      }
    } catch (e) {
      console.warn("Không gọi được PUT /api/flashcards:", e);
    }
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${ADMIN_API_URL}/flashcards`, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        const serverDecks = Array.isArray(data?.decks) ? data.decks : [];
        const serverCards = Array.isArray(data?.cards) ? data.cards : [];
        if (serverDecks.length > 0 || serverCards.length > 0) {
          setDecks(serverDecks);
          setFlashcards(serverCards);
          try {
            localStorage.setItem("lylia_decks_v1", JSON.stringify(serverDecks));
            localStorage.setItem("lylia_flashcards_v1", JSON.stringify(serverCards));
          } catch {}
        }
      } catch {}
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${ADMIN_API_URL}/shifts`, { cache: "no-store" });
        if (!res.ok) throw new Error("shifts");
        const data = await res.json();
        const rows = Array.isArray(data?.shifts) ? data.shifts : [];
        if (!cancelled && rows.length) {
          setScheduleByDay((prev) => {
            const next = { ...prev };
            for (const row of rows) {
              const day = Number(row.day_of_week);
              if (!next[day]) continue;
              next[day] = next[day].map((s) =>
                s.id === row.id || s.baseId === row.id
                  ? { ...s, status: row.status === "available" ? "available" : "booked", hasDayOverride: true }
                  : s
              );
            }
            return next;
          });
          setSyncStatus("Đồng bộ Supabase");
        }
      } catch {
        if (!cancelled) setSyncStatus("Khung giờ mặc định");
      }
      try {
        const wRes = await fetch(`${ADMIN_API_URL}/waitlist`, { cache: "no-store" });
        if (wRes.ok) {
          const wData = await wRes.json();
          if (!cancelled && Array.isArray(wData?.waitlist)) setWaitlist(wData.waitlist);
        }
      } catch {}
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function adminHeaders() {
    return {
      "Content-Type": "application/json",
      ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
    };
  }

  function handleAdminLogout() {
    try {
      sessionStorage.removeItem("lylia_admin_token");
      sessionStorage.removeItem("lylia_admin_refresh");
      sessionStorage.removeItem("lylia_admin_email");
    } catch {}
    setAdminToken("");
    setAdminRefreshToken("");
    setAdminEmailLogged("");
    setAdminEditMode(false);
    setAllowedEmails([]);
    setTuitionRecords([]);
  }

  async function tryRefreshAdminToken() {
    if (!adminRefreshToken || !SUPABASE_ANON_KEY) return "";
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_ANON_KEY },
        body: JSON.stringify({ refresh_token: adminRefreshToken }),
      });
      if (!res.ok) return "";
      const data = await res.json();
      if (!data?.access_token) return "";
      sessionStorage.setItem("lylia_admin_token", data.access_token);
      if (data.refresh_token) {
        sessionStorage.setItem("lylia_admin_refresh", data.refresh_token);
        setAdminRefreshToken(data.refresh_token);
      }
      setAdminToken(data.access_token);
      return data.access_token;
    } catch {
      return "";
    }
  }

  // Giữ phiên admin ổn định: thử refresh token nếu 401; chỉ thoát nếu vẫn 401/403 sau refresh
  useEffect(() => {
    if (!isVerifiedAdmin || !adminToken) return;
    let cancelled = false;
    (async () => {
      try {
        let tokenToUse = adminToken;
        let res = await fetch(`${ADMIN_API_URL}/admin/student-access`, {
          headers: { Authorization: `Bearer ${tokenToUse}` },
          cache: "no-store",
        });
        if (res.status === 401) {
          const refreshed = await tryRefreshAdminToken();
          if (refreshed) {
            tokenToUse = refreshed;
            res = await fetch(`${ADMIN_API_URL}/admin/student-access`, {
              headers: { Authorization: `Bearer ${tokenToUse}` },
              cache: "no-store",
            });
          }
        }
        if (res.status === 401 || res.status === 403) {
          const errData = await res.json().catch(() => ({}));
          if (!cancelled) {
            setAdminLoginErr(
              errData?.error ||
                "Phiên admin bị từ chối (kiểm tra SUPABASE_ADMIN_EMAIL và SUPABASE_SERVICE_ROLE_KEY trên Vercel)."
            );
            setShowAdminLogin(true);
            handleAdminLogout();
          }
          return;
        }
        if (res.ok) {
          const data = await res.json().catch(() => null);
          if (!cancelled && Array.isArray(data?.items)) setAllowedEmails(data.items);
        }
      } catch {}
      try {
        const tRes = await fetch(`${ADMIN_API_URL}/admin/tuition`, {
          headers: { Authorization: `Bearer ${adminToken}` },
          cache: "no-store",
        });
        if (tRes.ok) {
          const data = await tRes.json().catch(() => null);
          if (!cancelled && Array.isArray(data?.items)) setTuitionRecords(data.items);
        }
      } catch {}
    })();
    return () => {
      cancelled = true;
    };
  }, [isVerifiedAdmin, adminToken]);

  function go(nextRoute, courseId = null) {
    if (courseId) setSelectedId(courseId);
    setRoute(nextRoute);
    setMobileMenuOpen(false);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function scrollToHomePricing() {
    setRoute("home");
    setMobileMenuOpen(false);
    setTimeout(() => {
      const el = document.getElementById("home-pricing");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }, 60);
  }

  const detail = ALL.find((c) => c.id === selectedId) || COURSES[0];
  const active = ALL.find((c) => c.id === selectedId) || COURSES[0];
  const fee = mode === "one" ? active.oneFee : active.groupFee;

  const dayShifts = scheduleByDay[activeDay] || [];
  const hasAnyDayOverride = useMemo(
    () => Object.values(scheduleByDay).some((arr) => arr.some((s) => s.hasDayOverride)),
    [scheduleByDay]
  );

  const decksInLevel = useMemo(
    () => (fcLevelFilter === "ALL" ? decks : decks.filter((d) => d.level === fcLevelFilter)),
    [decks, fcLevelFilter]
  );

  const filteredFlashcards = useMemo(() => {
    return flashcards.filter((f) => {
      if (fcLevelFilter !== "ALL" && f.level !== fcLevelFilter) return false;
      if (fcDeckFilter !== "ALL" && f.deckId !== fcDeckFilter) return false;
      return true;
    });
  }, [flashcards, fcLevelFilter, fcDeckFilter]);

  const currentCard =
    filteredFlashcards.length > 0
      ? filteredFlashcards[fcIndex % filteredFlashcards.length]
      : null;
  const learnedCount = flashcards.filter((f) => f.learned).length;

  function handleHanziChange(val) {
    setFcHanzi(val);
    if (!fcPinyinManual) setFcPinyin(localPinyinFromHanzi(val));
  }
  function handleAutoFillPinyin() {
    setFcPinyinManual(false);
    setFcPinyin(localPinyinFromHanzi(fcHanzi));
  }
  function updateBulkRow(id, patch) {
    setBulkRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const next = { ...row, ...patch };
        if (Object.prototype.hasOwnProperty.call(patch, "hanzi") && !next.pinyinManual) {
          next.pinyin = localPinyinFromHanzi(patch.hanzi);
        }
        return next;
      })
    );
  }
  function addBulkRows(count = 1) {
    setBulkRows((prev) => [...prev, ...Array.from({ length: count }, () => createBulkRow())]);
  }
  function removeBulkRow(id) {
    setBulkRows((prev) => (prev.length <= 1 ? [createBulkRow()] : prev.filter((r) => r.id !== id)));
  }
  function autoFillAllBulkPinyin() {
    setBulkRows((prev) =>
      prev.map((r) => ({ ...r, pinyinManual: false, pinyin: localPinyinFromHanzi(r.hanzi) }))
    );
  }

function handleBulkGridSubmit(e) {
    e.preventDefault();
    const validRows = bulkRows.filter((r) => r.hanzi.trim() && r.meaning.trim());
    if (!validRows.length) return setFcNotice("Nhập ít nhất 1 hàng có Chữ Hán và Nghĩa.");
    const targetDeck = decks.find((d) => d.id === fcTargetDeckId) || decks[0];
    const items = validRows.map((r, idx) => ({
      id: `fc-grid-${Date.now().toString().slice(-6)}-${idx}`,
      deckId: targetDeck?.id || "deck-hsk1-b1",
      hanzi: r.hanzi.trim(),
      pinyin: (r.pinyin || localPinyinFromHanzi(r.hanzi)).trim(),
      meaning: r.meaning.trim(),
      level: targetDeck?.level || "HSK 1",
      example: r.example.trim(),
      learned: false,
    }));
    const nextCards = [...items, ...flashcards];
    setFlashcards(nextCards);
    syncFlashcardsToServer(decks, nextCards);
    setFcLevelFilter(targetDeck?.level || "HSK 1");
    setFcDeckFilter(targetDeck?.id || "ALL");
    setBulkRows([
      createBulkRow(),
      createBulkRow(),
      createBulkRow(),
      createBulkRow(),
      createBulkRow(),
    ]);
    setFcIndex(0);
    setFcFlipped(false);
    setFcNotice(
      `Đã thêm ${items.length} thẻ vào ${targetDeck?.level || "HSK 1"} · ${targetDeck?.title || "Bài 1"}.`
    );
  }

  function handleCreateDeck(e) {
    e.preventDefault();
    const unit = newDeckUnit.trim() || "Bài mới";
    const titleText = newDeckTitle.trim() ? `${unit} · ${newDeckTitle.trim()}` : unit;
    const newDeck = {
      id: `deck-${Date.now().toString().slice(-6)}`,
      level: newDeckLevel,
      unit,
      title: titleText,
    };
    const nextDecks = [newDeck, ...decks];
    setDecks(nextDecks);
    syncFlashcardsToServer(nextDecks, flashcards);
    setFcLevelFilter(newDeckLevel);
    setFcDeckFilter(newDeck.id);
    setFcTargetDeckId(newDeck.id);
    setGrantDeckId(newDeck.id);
    setNewDeckTitle("");
    setFcIndex(0);
    setFcFlipped(false);
    setFcNotice(`Đã tạo tập con "${newDeckLevel} · ${titleText}".`);
  }

  function handleAddFlashcard(e) {
    e.preventDefault();
    if (!fcHanzi.trim() || !fcMeaning.trim()) return;
    const targetDeck = decks.find((d) => d.id === fcTargetDeckId) || decks[0];
    const finalPinyin = fcPinyin.trim() || localPinyinFromHanzi(fcHanzi);
    const item = {
      id: `fc-${Date.now().toString().slice(-6)}`,
      deckId: targetDeck?.id || "deck-hsk1-b1",
      hanzi: fcHanzi.trim(),
      pinyin: finalPinyin,
      meaning: fcMeaning.trim(),
      level: targetDeck?.level || "HSK 1",
      example: fcExample.trim(),
      learned: false,
    };
    const nextCards = [item, ...flashcards];
    setFlashcards(nextCards);
    syncFlashcardsToServer(decks, nextCards);
    setFcLevelFilter(item.level);
    setFcDeckFilter(item.deckId);
    setFcHanzi("");
    setFcPinyin("");
    setFcPinyinManual(false);
    setFcMeaning("");
    setFcExample("");
    setFcIndex(0);
    setFcFlipped(false);
    setFcNotice(`Đã thêm "${item.hanzi}" (${finalPinyin}) vào ${item.level} · ${targetDeck?.title || "Bài 1"}.`);
  }

  function handleToggleLearned(id) {
    const nextCards = flashcards.map((f) => (f.id === id ? { ...f, learned: !f.learned } : f));
    setFlashcards(nextCards);
    syncFlashcardsToServer(decks, nextCards);
  }
  function handleDeleteFlashcard(id) {
    const nextCards = flashcards.filter((f) => f.id !== id);
    setFlashcards(nextCards);
    syncFlashcardsToServer(decks, nextCards);
    setFcIndex(0);
    setFcFlipped(false);
    setFcNotice("Đã xóa thẻ.");
  }
  function handleShuffleFlashcards() {
    const copy = [...flashcards];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setFlashcards(copy);
    syncFlashcardsToServer(decks, copy);
    setFcIndex(0);
    setFcFlipped(false);
    setFcNotice("Đã trộn thứ tự bộ thẻ.");
  }

  async function handleGrantEmailAccess(e) {
    e.preventDefault();
    if (!isVerifiedAdmin) return setShowAdminLogin(true);
    const normalized = grantEmailInput.trim().toLowerCase();
    if (!normalized) return;
    const entry = {
      email: normalized,
      courseId: grantCourseId,
      deckId: grantDeckId,
      addedAt: new Date().toLocaleDateString("vi-VN"),
    };
    try {
      const res = await fetch(`${ADMIN_API_URL}/admin/student-access`, {
        method: "POST",
        headers: adminHeaders(),
        body: JSON.stringify(entry),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setGrantNotice(errData?.error || "Không lưu được quyền truy cập lên máy chủ.");
        return;
      }
      const data = await res.json().catch(() => ({}));
      const saved = data?.item || entry;
      setAllowedEmails((prev) =>
        prev.some((x) => x.email === normalized)
          ? prev.map((x) => (x.email === normalized ? saved : x))
          : [saved, ...prev]
      );
      setGrantEmailInput("");
      const deck = decks.find((d) => d.id === grantDeckId);
      setGrantNotice(
        `Đã cấp quyền máy chủ cho ${normalized} · ${deck ? `${deck.level} · ${deck.title}` : "Tất cả tập con"}.`
      );
    } catch {
      setGrantNotice("Lỗi kết nối khi cấp quyền học viên.");
    }
  }

  async function handleRevokeEmailAccess(emailToRemove) {
    if (!isVerifiedAdmin) return;
    try {
      const res = await fetch(
        `${ADMIN_API_URL}/admin/student-access/${encodeURIComponent(emailToRemove)}`,
        { method: "DELETE", headers: adminHeaders() }
      );
      if (!res.ok) return setGrantNotice("Không thể thu hồi quyền trên máy chủ.");
      setAllowedEmails((prev) => prev.filter((x) => x.email !== emailToRemove));
      setGrantNotice(`Đã thu hồi quyền của ${emailToRemove}.`);
    } catch {
      setGrantNotice("Lỗi kết nối khi thu hồi quyền.");
    }
  }

  async function verifyStudentAccess({ emailVal, codeVal }) {
    const cleanEmail = String(emailVal || "").trim().toLowerCase();
    const cleanCode = String(codeVal || "").trim().toUpperCase();
    const res = await fetch(`${ADMIN_API_URL}/student/access`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: cleanEmail, code: cleanCode }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.authorized) {
      return {
        ok: false,
        message:
          data?.error ||
          "Email hoặc mã học viên chưa được xác thực trên hệ thống. Vui lòng liên hệ Lylia.",
      };
    }
    const course = ALL.find((c) => c.id === data.courseId) || COURSES[0];
    const deck = decks.find((d) => d.id === data.deckId) || null;
    const sessionObj = {
      code: data.code || cleanCode,
      email: data.email || cleanEmail,
      token: data.token || "",
      courseId: course.id,
      deckId: data.deckId || "ALL",
      verified: true,
    };
    try {
      sessionStorage.setItem(STUDENT_SESSION_KEY, JSON.stringify(sessionObj));
    } catch {}
    setAuth({ ...sessionObj, course });
    if (deck) {
      setFcLevelFilter(deck.level);
      setFcDeckFilter(deck.id);
    }
    return {
      ok: true,
      course,
      deck,
      message: `Đã xác thực quyền học cho ${sessionObj.email || sessionObj.code} (${course.label}${
        deck ? ` · ${deck.title}` : ""
      }).`,
    };
  }

  async function handleCheckStudentEmail(e) {
    e.preventDefault();
    setCheckingStudent(true);
    setStudentCheckStatus(null);
    try {
      const result = await verifyStudentAccess({
        emailVal: studentCheckEmail,
        codeVal: studentCheckCode,
      });
      setStudentCheckStatus(result);
    } catch {
      setStudentCheckStatus({
        ok: false,
        message: "Không thể kết nối máy chủ xác thực học viên. Vui lòng thử lại sau.",
      });
    } finally {
      setCheckingStudent(false);
    }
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
      const expected = unit > 0 ? done * unit : Number(r.totalFee || 0);
      const paid = Number(r.paidAmount || 0);
      return { expected, paid, remaining: Math.max(0, expected - paid) };
    }
    const expected = Number(r.totalFee || 0);
    const paid = Number(r.paidAmount || 0);
    return { expected, paid, remaining: Math.max(0, expected - paid) };
  };

  const tuitionSummary = useMemo(() => {
    let totalExpected = 0,
      totalPaid = 0,
      phase2Alerts = 0,
      unpaidCount = 0;
    for (const r of tuitionRecords) {
      const { expected, paid, remaining } = getRecordAmounts(r);
      totalExpected += expected;
      totalPaid += paid;
      if (remaining > 0) unpaidCount += 1;
      if (r.planType === "two_installments" && remaining > 0 && Number(r.sessionsDone || 0) >= 14)
        phase2Alerts += 1;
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
      if (
        tuitionStatusFilter === "PHASE2_ALERT" &&
        !(r.planType === "two_installments" && remaining > 0 && Number(r.sessionsDone || 0) >= 14)
      )
        return false;
      if (q && !`${r.studentName} ${r.phone} ${r.subject} ${r.note}`.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [tuitionRecords, tuitionSubjectFilter, tuitionStatusFilter, tuitionSearch]);

  async function persistTuitionRecord(record) {
    if (!isVerifiedAdmin) return;
    try {
      await fetch(`${ADMIN_API_URL}/admin/tuition`, {
        method: "POST",
        headers: adminHeaders(),
        body: JSON.stringify(record),
      });
    } catch {}
  }

const TUITION_STORAGE_KEY = "lylia_tuition_records_v1";

  function saveTuitionLocal(records) {
    try {
      localStorage.setItem(TUITION_STORAGE_KEY, JSON.stringify(records));
    } catch {}
  }

  async function handleAddTuitionRecord(e) {
    e.preventDefault();
    if (!isVerifiedAdmin) return setShowAdminLogin(true);
    const isMonthly = newStudentPlan === "monthly";
    const spw = Math.max(1, Number(newStudentSessionsPerWeek || 2));
    const sessionsTotal = isMonthly ? spw * 4 : Math.max(1, Number(newStudentSessionsTotal || 15));
    const feePerSession = isMonthly ? Math.max(0, Number(newStudentFeePerSession || 0)) : 0;
    const totalFee = isMonthly
      ? sessionsTotal * feePerSession
      : Math.max(0, Number(newStudentTotalFee || 0));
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
        : newStudentCycleLabel.trim() || "Đợt 1/2",
      note: newStudentNote.trim(),
      updatedAt: new Date().toLocaleDateString("vi-VN"),
    };
    const nextRecords = [record, ...tuitionRecords];
    setTuitionRecords(nextRecords);
    saveTuitionLocal(nextRecords);
    await persistTuitionRecord(record);
    setNewStudentName("");
    setNewStudentPhone("");
    setNewStudentNote("");
    setTuitionNotice(`Đã thêm học viên ${record.studentName}.`);
  }

  async function handleRecordInstallment(id, actionType) {
    if (!isVerifiedAdmin) return;
    let updatedItem = null;
    const nextRecords = tuitionRecords.map((r) => {
      if (r.id !== id) return r;
      const { expected } = getRecordAmounts(r);
      if (actionType === "full_100") {
        updatedItem = { ...r, paidAmount: expected, cycleLabel: "Đã thanh toán đủ" };
        return updatedItem;
      }
      if (actionType === "reset_month") {
        updatedItem = {
          ...r,
          sessionsDone: 0,
          sessionsTotal: Number(r.sessionsPerWeek || 2) * 4,
          paidAmount: 0,
          cycleLabel: "Tháng mới (Chưa thanh toán)",
        };
        return updatedItem;
      }
      return r;
    });
    if (!updatedItem) return;
    setTuitionRecords(nextRecords);
    saveTuitionLocal(nextRecords);
    await persistTuitionRecord(updatedItem);
  }

  async function handleBumpSession(id) {
    if (!isVerifiedAdmin) return;
    let updatedItem = null;
    const nextRecords = tuitionRecords.map((r) => {
      if (r.id !== id) return r;
      updatedItem = {
        ...r,
        sessionsDone:
          r.planType === "monthly"
            ? Number(r.sessionsDone || 0) + 1
            : Math.min(Number(r.sessionsTotal || 99), Number(r.sessionsDone || 0) + 1),
      };
      return updatedItem;
    });
    if (!updatedItem) return;
    setTuitionRecords(nextRecords);
    saveTuitionLocal(nextRecords);
    await persistTuitionRecord(updatedItem);
  }

  async function handleDeleteTuitionRecord(id) {
    if (!isVerifiedAdmin) return;
    const nextRecords = tuitionRecords.filter((r) => r.id !== id);
    setTuitionRecords(nextRecords);
    saveTuitionLocal(nextRecords);
    try {
      await fetch(`${ADMIN_API_URL}/admin/tuition/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: adminHeaders(),
      });
    } catch {}
  }

  function openShiftForm(shift, preset = null) {
    setSelectedShift(shift);
    setShiftNotice("");
    setShiftNoticeOk(true);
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
    setShiftNoticeOk(false);
    const fixedSessions = DEFAULT_SESSIONS_BY_LEVEL[shiftCourse] || 15;
    const payload = {
      shift_id: selectedShift.id,
      day_of_week: selectedShift.dayOfWeek,
      course_level: shiftCourse,
      class_type: shiftClassType,
      desired_sessions: fixedSessions,
      backup_shift_ids: backupShiftIds,
      student_name: shiftName.trim(),
      phone: shiftPhone.trim(),
      note: `${shiftFormat}${shiftNote ? ` · ${shiftNote}` : ""}`,
    };

    if (shiftClassType === "trial") {
      const existing = trialByShift[selectedShift.id] || [];
      if (existing.length >= TRIAL_QUOTA) {
        setShiftNotice(
          `Ca ${selectedShift.name} đã đủ ${TRIAL_QUOTA}/${TRIAL_QUOTA} học viên chờ học thử.`
        );
        setSubmittingShift(false);
        return;
      }
      try {
        const res = await fetch(`${ADMIN_API_URL}/trial-waitlist`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data?.ok === false) {
          setShiftNotice(
            data?.error ||
              "Chưa ghi nhận được yêu cầu học thử lên máy chủ. Vui lòng thử lại hoặc nhắn Zalo."
          );
          setSubmittingShift(false);
          return;
        }
        const savedTrial = data?.item || {
          id: `TRIAL-${Date.now().toString().slice(-6)}`,
          ...payload,
          status: "waiting",
        };
        setTrialWaitlist((prev) => [savedTrial, ...prev]);
        setShiftNoticeOk(true);
        setShiftNotice(
          `Đã ghi nhận vào danh sách chờ học thử (${existing.length + 1}/${TRIAL_QUOTA}).`
        );
        setShiftName("");
        setShiftPhone("");
        setShiftNote("");
      } catch {
        setShiftNotice(
          "Không thể kết nối máy chủ để lưu đăng ký học thử. Vui lòng thử lại hoặc nhắn Zalo."
        );
      } finally {
        setSubmittingShift(false);
      }
      return;
    }

    try {
      const res = await fetch(`${ADMIN_API_URL}/waitlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.ok === false) {
        setShiftNotice(
          data?.error || "Chưa ghi nhận được yêu cầu ghép nhóm. Vui lòng thử lại hoặc nhắn Zalo."
        );
        setSubmittingShift(false);
        return;
      }
      if (data?.item) setWaitlist((prev) => [data.item, ...prev]);
      setShiftNoticeOk(true);
      setShiftNotice(
        `Đã ghi nhận yêu cầu (mã ${data?.item?.id || "OK"}). Lylia sẽ liên hệ xác nhận sớm.`
      );
      setShiftName("");
      setShiftPhone("");
      setShiftNote("");
    } catch {
      setShiftNotice(
        "Không gửi được yêu cầu lên máy chủ. Vui lòng thử lại hoặc nhắn Zalo trực tiếp."
      );
    } finally {
      setSubmittingShift(false);
    }
  }

  async function handleMarkTrialScheduled(shiftId) {
    if (!isVerifiedAdmin) return;
    setTrialWaitlist((prev) =>
      prev.map((item) => (item.shift_id === shiftId ? { ...item, status: "scheduled" } : item))
    );
    try {
      await fetch(`${ADMIN_API_URL}/admin/trial-waitlist/reset`, {
        method: "POST",
        headers: adminHeaders(),
        body: JSON.stringify({ shift_id: shiftId }),
      });
    } catch {}
  }

  async function handleAdminLogin(e) {
    e.preventDefault();
    setAdminLoginErr("");
    if (!SUPABASE_ANON_KEY) {
      return setAdminLoginErr("Thiếu VITE_SUPABASE_ANON_KEY trên Vercel.");
    }
    setAdminLoggingIn(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_ANON_KEY },
        body: JSON.stringify({ email: adminEmailInput.trim(), password: adminPasswordInput }),
      });
      const data = await res.json();
      if (!res.ok || !data?.access_token) {
        return setAdminLoginErr(data?.error_description || "Đăng nhập admin thất bại.");
      }
      sessionStorage.setItem("lylia_admin_token", data.access_token);
      if (data.refresh_token) sessionStorage.setItem("lylia_admin_refresh", data.refresh_token);
      sessionStorage.setItem("lylia_admin_email", data.user?.email || adminEmailInput.trim());
      setAdminToken(data.access_token);
      setAdminRefreshToken(data.refresh_token || "");
      setAdminEmailLogged(data.user?.email || adminEmailInput.trim());
      setAdminPasswordInput("");
      setShowAdminLogin(false);
      setAdminEditMode(true);
    } catch {
      setAdminLoginErr("Lỗi kết nối khi đăng nhập admin.");
    } finally {
      setAdminLoggingIn(false);
    }
  }

  async function handleSetShiftStatus(shift, nextStatus, { isUndo = false } = {}) {
    if (!isVerifiedAdmin || !adminToken) return setShowAdminLogin(true);
    const prevStatus = shift.status;
    const targetDay = shift.dayOfWeek || activeDay;
    setSavingShiftId(shift.id);
    try {
      const res = await fetch(`${ADMIN_API_URL}/shifts/${encodeURIComponent(shift.id)}`, {
        method: "PATCH",
        headers: adminHeaders(),
        body: JSON.stringify({
          day_of_week: targetDay,
          status: nextStatus,
          updated_at: new Date().toISOString(),
        }),
      });
      if (!res.ok) {
        setShiftNoticeOk(false);
        setShiftNotice("Không cập nhật được trạng thái ca học trên máy chủ.");
        return;
      }
      setScheduleByDay((prev) => ({
        ...prev,
        [targetDay]: (prev[targetDay] || []).map((s) =>
          s.id === shift.id ? { ...s, status: nextStatus, hasDayOverride: true } : s
        ),
      }));
      setLastAdminShiftChange(
        isUndo
          ? null
          : {
              shiftId: shift.id,
              shiftName: shift.name,
              dayOfWeek: targetDay,
              previousStatus: prevStatus,
              nextStatus,
            }
      );
    } finally {
      setSavingShiftId("");
    }
  }

  async function handleUndoAdminShiftChange() {
    if (!lastAdminShiftChange) return;
    const snap = lastAdminShiftChange;
    await handleSetShiftStatus(
      { id: snap.shiftId, name: snap.shiftName, dayOfWeek: snap.dayOfWeek, status: snap.nextStatus },
      snap.previousStatus,
      { isUndo: true }
    );
  }

  function makePlannerKey(year, week, dayId, baseShiftId) {
    return `${year}-W${String(week).padStart(2, "0")}-D${dayId}-${baseShiftId}`;
  }
  function startEditPlannerCell(dayId, baseShift) {
    const existing =
      plannerNotes[makePlannerKey(plannerYear, plannerWeek, dayId, baseShift.id)] || {};
    setEditingCellKey(makePlannerKey(plannerYear, plannerWeek, dayId, baseShift.id));
    setDraftStudents(existing.students || "");
    setDraftLevel(existing.level || "HSK1");
    setDraftStatus(existing.status || "Đang học");
    setDraftMemo(existing.memo || "");
  }
  async function savePlannerCell(dayId, baseShift) {
    if (!isVerifiedAdmin) return setShowAdminLogin(true);
    const key = makePlannerKey(plannerYear, plannerWeek, dayId, baseShift.id);
    const entry = {
      students: draftStudents.trim(),
      level: draftLevel,
      status: draftStatus,
      memo: draftMemo.trim(),
    };
    setPlannerNotes((prev) => ({ ...prev, [key]: entry }));
    setEditingCellKey("");
    try {
      const res = await fetch(`${ADMIN_API_URL}/admin/planner`, {
        method: "PUT",
        headers: adminHeaders(),
        body: JSON.stringify({ key, entry }),
      });
      setPlannerSavedNotice(
        res.ok
          ? `Đã lưu & đồng bộ Tuần ${plannerWeek} · ${baseShift.name}.`
          : `Đã lưu cục bộ Tuần ${plannerWeek} · ${baseShift.name} (chưa đồng bộ máy chủ).`
      );
    } catch {
      setPlannerSavedNotice(`Đã lưu cục bộ Tuần ${plannerWeek} · ${baseShift.name}.`);
    }
  }
  function shiftPlannerWeek(delta) {
    let nextWeek = plannerWeek + delta;
    let nextYear = plannerYear;
    if (nextWeek > 52) {
      nextWeek = 1;
      nextYear += 1;
    } else if (nextWeek < 1) {
      nextWeek = 52;
      nextYear -= 1;
    }
    setPlannerYear(nextYear);
    setPlannerWeek(nextWeek);
    setEditingCellKey("");
  }

  async function onSubmitCourse(e) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    setMsgOk(false);
    const orderCode = `LYLIA-${Date.now().toString().slice(-6)}`;
    const payload = {
      orderType: "Đăng ký khóa",
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      level: active.label,
      courseId: active.id,
      classMode: mode,
      selectedShiftIds: selectedCourseShiftIds,
      totalFee: fee,
      orderCode,
      note: note.trim(),
    };
   try {
      const targetUrl = APPS_SCRIPT_URL || `${ADMIN_API_URL}/registrations`;
      const isAppsScript = /script\.google\.com\/macros/i.test(targetUrl);

      if (isAppsScript) {
        await fetch(targetUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload),
        });
      } else {
        const res = await fetch(targetUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || data?.ok === false) {
          setMsg(
            data?.error ||
              "Chưa ghi nhận được đăng ký trên máy chủ. Vui lòng kiểm tra lại hoặc nhắn Zalo."
          );
          return;
        }
      }

      setMsgOk(true);
      setMsg(`Đăng ký đã được ghi nhận (mã ${orderCode}). Lylia sẽ liên hệ xác nhận lịch học.`);
      setName("");
      setPhone("");
      setEmail("");
      setNote("");
    } catch {
      setMsg(
        "Không thể xác nhận đăng ký từ máy chủ (có thể do lỗi mạng hoặc CORS). Vui lòng nhắn Zalo để được xác nhận."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setLoginErr("");
    setLoginBusy(true);
    try {
      const result = await verifyStudentAccess({
        emailVal: loginEmail,
        codeVal: loginCode,
      });
      if (!result.ok) {
        setLoginErr(result.message);
        return;
      }
      go("portal");
    } catch {
      setLoginErr("Không thể kết nối máy chủ xác thực học viên.");
    } finally {
      setLoginBusy(false);
    }
  }

  function handleStudentLogout() {
    try {
      sessionStorage.removeItem(STUDENT_SESSION_KEY);
    } catch {}
    setAuth(null);
    setStudentCheckStatus(null);
    go("home");
  }

  const card = {
    background: P.white,
    border: `1px solid ${P.border}`,
    borderRadius: 22,
    padding: isMobile ? 16 : 24,
    boxShadow: "0 10px 28px rgba(198,120,156,0.07)",
  };
  const btnMain = {
    padding: "11px 18px",
    borderRadius: 14,
    border: "none",
    background: P.deep,
    color: P.white,
    fontWeight: 600,
    cursor: "pointer",
    textDecoration: "none",
    display: "inline-block",
    textAlign: "center",
  };
  const btnSub = {
    padding: "11px 18px",
    borderRadius: 14,
    border: `1px solid ${P.pink}`,
    background: P.roseBg,
    color: P.plum,
    fontWeight: 600,
    cursor: "pointer",
    textDecoration: "none",
    display: "inline-block",
    textAlign: "center",
  };
  const inp = {
    padding: 11,
    borderRadius: 12,
    border: `1px solid ${P.border}`,
    background: P.bg,
    color: P.plum,
    width: "100%",
    boxSizing: "border-box",
    fontSize: 14,
  };
  const activeHub = HSK_HUBS.find((h) => h.level === selectedHubLevel) || HSK_HUBS[0];

const NOTION_EXERCISE_EMBED_URL =
  "https://royal-holiday-2eb.notion.site/ebd//08452433d44682588c7881ea4e71ae00";
const NOTION_EXERCISE_PAGE_URL =
  "https://royal-holiday-2eb.notion.site/08452433d44682588c7881ea4e71ae00";

const renderNotionEmbed = (url, title) => (
  <div style={{ display: "grid", gap: 16 }}>
    <div
      style={{
        background: "#FFFFFF",
        border: `1px solid ${P.border}`,
        borderRadius: 16,
        padding: 16,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 12,
        }}
      >
        <div>
          <div style={{ fontWeight: 700, color: P.plum }}>Notion bài tập học viên</div>
          <a
            href={NOTION_EXERCISE_PAGE_URL}
            target="_blank"
            rel="noreferrer"
            style={{ color: P.deep, fontSize: 14, wordBreak: "break-all" }}
          >
            {NOTION_EXERCISE_PAGE_URL}
          </a>
        </div>
        <a
          href={NOTION_EXERCISE_PAGE_URL}
          target="_blank"
          rel="noreferrer"
          style={{
            ...btnMain,
            padding: "8px 14px",
            fontSize: 13,
            textDecoration: "none",
          }}
        >
          Mở Notion bài tập
        </a>
      </div>

      <div
        style={{
          position: "relative",
          borderRadius: 16,
          overflow: "hidden",
          border: `1.5px solid ${P.pink}`,
          background: "#FFFFFF",
        }}
      >
        <iframe
          src={NOTION_EXERCISE_EMBED_URL}
          title={title || "Notion bài tập Lylia Chinese"}
          width="100%"
          height="600"
          frameBorder="0"
          allowFullScreen
          style={{ display: "block", width: "100%", height: 600, background: "#FFFFFF" }}
        />
      </div>
    </div>

    {(PRIVATE_DRIVE_ID || PUBLIC_DRIVE_ID) && (
      <div
        style={{
          background: "#FFFFFF",
          border: `1px solid ${P.border}`,
          borderRadius: 16,
          padding: 16,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 12,
          }}
        >
          <div style={{ fontWeight: 700, color: P.plum }}>Thư mục Google Drive học liệu</div>
          <a
            href={`https://drive.google.com/drive/folders/${PRIVATE_DRIVE_ID || PUBLIC_DRIVE_ID}`}
            target="_blank"
            rel="noreferrer"
            style={{ color: P.deep, fontWeight: 600, fontSize: 14 }}
          >
            Mở Drive trong tab mới
          </a>
        </div>
        <iframe
          src={`https://drive.google.com/embeddedfolderview?id=${PRIVATE_DRIVE_ID || PUBLIC_DRIVE_ID}#grid`}
          title="Google Drive học liệu"
          width="100%"
          height="480"
          frameBorder="0"
          style={{ display: "block", width: "100%", height: 480, background: "#FFFFFF" }}
        />
      </div>
    )}
  </div>
);
  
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
        {queue.length > 0 && (
          <span style={{ padding: "5px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600, background: P.waitBg, color: P.waitText }}>
            👥 Chờ {queue.length}/3
          </span>
        )}
        {tQueue.length > 0 && (
          <span style={{ padding: "5px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600, background: "#FFEAF2", color: P.deep }}>
            🎓 Học thử {tQueue.length}/{TRIAL_QUOTA}
          </span>
        )}
        {canEdit && (
          <div style={{ display: "inline-flex", gap: 6 }}>
            <button
              type="button"
              disabled={busyRow || isAvail}
              onClick={(e) => {
                e.stopPropagation();
                handleSetShiftStatus(shift, "available");
              }}
              style={{ padding: "5px 10px", borderRadius: 10, border: `1px solid ${P.pink}`, background: isAvail ? P.pastel : P.white, color: P.availText, fontSize: 12, fontWeight: 600, cursor: "pointer" }}
            >
              Còn trống
            </button>
            <button
              type="button"
              disabled={busyRow || !isAvail}
              onClick={(e) => {
                e.stopPropagation();
                handleSetShiftStatus(shift, "booked");
              }}
              style={{ padding: "5px 10px", borderRadius: 10, border: `1px solid ${P.border}`, background: !isAvail ? P.bookedBg : P.white, color: P.bookedText, fontSize: 12, fontWeight: 600, cursor: "pointer" }}
            >
              Đã kín lịch
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderAdminLoginBox = () =>
    !isVerifiedAdmin &&
    showAdminLogin && (
      <form
        onSubmit={handleAdminLogin}
        style={{ marginTop: 14, padding: 16, borderRadius: 16, background: P.white, border: `1px solid ${P.pink}`, display: "grid", gap: 10 }}
      >
        <div style={{ fontWeight: 700, color: P.plum, fontSize: 14 }}>Đăng nhập quản trị viên (Supabase Auth)</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 10 }}>
          <input type="email" required placeholder="Email admin" value={adminEmailInput} onChange={(e) => setAdminEmailInput(e.target.value)} style={inp} />
          <input type="password" required placeholder="Mật khẩu" value={adminPasswordInput} onChange={(e) => setAdminPasswordInput(e.target.value)} style={inp} />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" disabled={adminLoggingIn} style={btnMain}>
            {adminLoggingIn ? "Đang đăng nhập..." : "Xác nhận"}
          </button>
          <button
            type="button"
            onClick={() => {
              setShowAdminLogin(false);
              setAdminLoginErr("");
            }}
            style={btnSub}
          >
            Đóng
          </button>
        </div>
        {adminLoginErr && <div style={{ color: "#A62626", fontSize: 13 }}>{adminLoginErr}</div>}
      </form>
    );

  const renderScheduleSection = () => {
    const pickedQueue = selectedShift ? waitlistByShift[selectedShift.id] || [] : [];
    const pickedTrialQueue = selectedShift ? trialByShift[selectedShift.id] || [] : [];
    const fixedSessions = DEFAULT_SESSIONS_BY_LEVEL[shiftCourse] || 15;
    return (
      <section style={{ ...card, background: `linear-gradient(180deg, ${P.white} 0%, ${P.roseBg} 100%)` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.1, color: P.deep, background: P.pastel, padding: "4px 10px", borderRadius: 999 }}>
              LYLIA CHINESE · {syncStatus}
            </span>
            <h2 style={{ margin: "10px 0 4px", fontFamily: '"Playfair Display", serif', fontSize: 26, color: P.plum }}>
              LỊCH HỌC & GHÉP NHÓM LINH HOẠT
            </h2>
            <p style={{ margin: 0, color: P.soft, fontSize: 14 }}>
              Bấm vào ca học để ghép nhóm hoặc vào danh sách chờ học thử (đủ 5 người mở 1 buổi).
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {isVerifiedAdmin ? (
              <>
                <span style={{ fontSize: 12, color: P.availText, fontWeight: 600 }}>Admin: {adminEmailLogged}</span>
                <button type="button" onClick={() => go("admin-tuition")} style={btnMain}>Học phí</button>
                <button type="button" onClick={() => go("admin-planner")} style={btnSub}>Sổ lịch Admin</button>
                <button type="button" onClick={() => setAdminEditMode((v) => !v)} style={btnSub}>
                  {adminEditMode ? "Xong chỉnh sửa" : "Chỉnh sửa lịch học"}
                </button>
                <button type="button" onClick={handleAdminLogout} style={{ ...btnSub, fontSize: 12 }}>Thoát admin</button>
              </>
            ) : (
              <button type="button" onClick={() => setShowAdminLogin((v) => !v)} style={{ ...btnSub, fontSize: 12 }}>
                Đăng nhập admin
              </button>
            )}
          </div>
        </div>
        {renderAdminLoginBox()}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 18, marginBottom: 14 }}>
          {DAYS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setActiveDay(d.id);
                setSelectedShift(null);
              }}
              style={{
                padding: "8px 14px",
                borderRadius: 999,
                border: `1px solid ${d.id === activeDay ? P.deep : P.border}`,
                background: d.id === activeDay ? P.deep : P.white,
                color: d.id === activeDay ? P.white : P.ink,
                fontWeight: 600,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              {d.label}
            </button>
          ))}
        </div>
        {!hasAnyDayOverride && (
          <div style={{ background: P.roseBg, border: `1px solid ${P.pink}`, borderRadius: 14, padding: "10px 14px", fontSize: 13, marginBottom: 14, color: P.plum }}>
            Đang hiển thị khung giờ trống chung; bạn vẫn có thể bấm vào từng ca để ghép nhóm hoặc chờ học thử.
          </div>
        )}
        {!isMobile ? (
          <div style={{ overflowX: "auto", borderRadius: 16, border: `1px solid ${P.border}`, background: P.white }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ background: P.pastel, textAlign: "left", color: P.plum }}>
                  <th style={{ padding: "12px 16px" }}>Ca học</th>
                  <th style={{ padding: "12px 16px" }}>Thời gian</th>
                  <th style={{ padding: "12px 16px" }}>Trạng thái & Hàng chờ</th>
                </tr>
              </thead>
              <tbody>
                {dayShifts.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => openShiftForm(s)}
                    style={{ borderTop: `1px solid ${P.border}`, cursor: "pointer", background: selectedShift?.id === s.id ? P.roseBg : P.white }}
                  >
                    <td style={{ padding: "13px 16px", fontWeight: 600, color: P.plum }}>{s.name}</td>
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
              <div
                key={s.id}
                onClick={() => openShiftForm(s)}
                style={{ padding: 14, borderRadius: 16, border: `1px solid ${selectedShift?.id === s.id ? P.deep : P.border}`, background: selectedShift?.id === s.id ? P.roseBg : P.white, display: "grid", gap: 8, cursor: "pointer" }}
              >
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
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button type="button" onClick={() => setShiftClassType("group")} style={{ padding: "6px 12px", borderRadius: 999, border: `1px solid ${P.pink}`, background: shiftClassType === "group" ? P.pastel : P.white, fontSize: 12, cursor: "pointer" }}>
                  Ghép nhóm ({pickedQueue.length})
                </button>
                <button type="button" onClick={() => setShiftClassType("trial")} style={{ padding: "6px 12px", borderRadius: 999, border: `1px solid ${P.pink}`, background: shiftClassType === "trial" ? P.roseBg : P.white, fontSize: 12, cursor: "pointer" }}>
                  Chờ học thử ({pickedTrialQueue.length}/{TRIAL_QUOTA})
                </button>
                <button type="button" onClick={() => setSelectedShift(null)} style={{ background: "none", border: "none", color: P.soft, cursor: "pointer" }}>Đóng</button>
              </div>
            </div>
            {shiftClassType === "trial" && isVerifiedAdmin && pickedTrialQueue.length > 0 && (
              <button type="button" onClick={() => handleMarkTrialScheduled(selectedShift.id)} style={{ ...btnMain, width: "fit-content", fontSize: 12 }}>
                Đã mở buổi học thử (reset)
              </button>
            )}
            <form onSubmit={handleSubmitShiftRequest} style={{ display: "grid", gap: 10 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 10 }}>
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
                <div style={{ ...inp, background: P.roseBg, color: P.soft }}>Mặc định: {fixedSessions} buổi</div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 10 }}>
                <input required placeholder="Họ và tên" value={shiftName} onChange={(e) => setShiftName(e.target.value)} style={inp} />
                <input required type="tel" placeholder="Số điện thoại / Zalo" value={shiftPhone} onChange={(e) => setShiftPhone(e.target.value)} style={inp} />
              </div>
              <input placeholder="Ghi chú" value={shiftNote} onChange={(e) => setShiftNote(e.target.value)} style={inp} />
              <button type="submit" disabled={submittingShift} style={btnMain}>
                {submittingShift ? "Đang gửi..." : shiftClassType === "trial" ? "Vào danh sách chờ học thử" : "Gửi yêu cầu"}
              </button>
            </form>
          </div>
        )}
        {(shiftNotice || (isVerifiedAdmin && lastAdminShiftChange)) && (
          <div style={{ marginTop: 12, padding: 12, borderRadius: 12, background: shiftNoticeOk ? P.pastel : "#FFE8EE", color: shiftNoticeOk ? P.plum : "#9B2C4B", fontWeight: 600, fontSize: 14, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span>{shiftNotice}</span>
            {isVerifiedAdmin && lastAdminShiftChange && (
              <button type="button" onClick={handleUndoAdminShiftChange} style={{ ...btnSub, padding: "6px 12px", fontSize: 12 }}>
                Hoàn tác chốt lịch ({lastAdminShiftChange.shiftName})
              </button>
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
          <h1 style={{ margin: 0, fontFamily: '"Playfair Display", serif', color: P.plum }}>Sổ lịch theo dõi (Chỉ Admin)</h1>
          <form onSubmit={handleAdminLogin} style={{ display: "grid", gap: 10 }}>
            <input type="email" required placeholder="Email admin" value={adminEmailInput} onChange={(e) => setAdminEmailInput(e.target.value)} style={inp} />
            <input type="password" required placeholder="Mật khẩu" value={adminPasswordInput} onChange={(e) => setAdminPasswordInput(e.target.value)} style={inp} />
            <button type="submit" disabled={adminLoggingIn} style={btnMain}>Đăng nhập admin</button>
          </form>
          {adminLoginErr && <div style={{ color: "#A62626", fontSize: 13 }}>{adminLoginErr}</div>}
        </section>
      );
    }
    const activeEditMeta = (() => {
      if (!editingCellKey) return null;
      for (const d of DAYS) for (const s of BASE_SHIFTS) if (makePlannerKey(plannerYear, plannerWeek, d.id, s.id) === editingCellKey) return { day: d, shift: s };
      return null;
    })();
    return (
      <section style={{ ...card, background: `linear-gradient(180deg, ${P.white} 0%, ${P.roseBg} 100%)`, display: "grid", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: P.deep, background: P.pastel, padding: "4px 10px", borderRadius: 999 }}>SỔ LỊCH 52 TUẦN</span>
            <h1 style={{ margin: "8px 0 2px", fontFamily: '"Playfair Display", serif', fontSize: 26, color: P.plum }}>Bảng lịch học viên theo tuần</h1>
            <p style={{ margin: 0, color: P.soft, fontSize: 13 }}>Tuần {plannerWeek}/52 · {plannerYear} ({weekDates[0]?.labelDate} – {weekDates[6]?.labelDate})</p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <button type="button" onClick={() => go("admin-tuition")} style={btnSub}>Sang trang Học phí</button>
            <button type="button" onClick={() => shiftPlannerWeek(-1)} style={btnSub}>← Tuần trước</button>
            <select value={plannerWeek} onChange={(e) => { setPlannerWeek(Number(e.target.value)); setEditingCellKey(""); }} style={{ ...inp, width: "auto", padding: "9px 12px", fontWeight: 600 }}>
              {Array.from({ length: 52 }, (_, i) => i + 1).map((w) => <option key={w} value={w}>Tuần {w}</option>)}
            </select>
            <button type="button" onClick={() => shiftPlannerWeek(1)} style={btnMain}>Lật tuần sau →</button>
          </div>
        </div>
        <div style={{ overflowX: "auto", borderRadius: 18, border: `1px solid ${P.pink}`, background: P.white }}>
          <table style={{ width: "100%", minWidth: 860, borderCollapse: "collapse", fontSize: 12.5 }}>
            <thead>
              <tr style={{ background: P.pastel }}>
                <th style={{ padding: 12, textAlign: "left", position: "sticky", left: 0, background: P.pastel, zIndex: 2, borderRight: `1px solid ${P.pink}`, width: 135 }}>Ca / Giờ</th>
                {weekDates.map((d) => (
                  <th key={d.id} style={{ padding: 10, textAlign: "left", borderRight: `1px solid ${P.border}`, minWidth: 112 }}>
                    <div style={{ fontWeight: 700, color: P.plum }}>{d.label}</div>
                    <div style={{ fontSize: 11, color: P.soft, fontWeight: 500 }}>{d.labelDate}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BASE_SHIFTS.map((baseShift) => (
                <tr key={baseShift.id} style={{ borderTop: `1px solid ${P.border}` }}>
                  <td style={{ padding: "10px 12px", position: "sticky", left: 0, background: P.roseBg, zIndex: 1, borderRight: `1px solid ${P.pink}`, verticalAlign: "top" }}>
                    <div style={{ fontWeight: 700, color: P.plum }}>{baseShift.name}</div>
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
                        style={{ padding: "8px 9px", borderRight: `1px solid ${P.border}`, verticalAlign: "top", cursor: "pointer", background: isSelected ? P.pastel : hasContent ? pastel.bg : P.white }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 4, marginBottom: 4 }}>
                          <span style={{ fontSize: 10.5, fontWeight: 700, padding: "2px 6px", borderRadius: 999, background: pastel.badgeBg, color: pastel.text }}>{levelKey}</span>
                          <span style={{ fontSize: 10, color: P.soft }}>{entry.status || "Trống"}</span>
                        </div>
                        <div style={{ fontWeight: 600, color: hasContent ? P.plum : "#B8A3B2", lineHeight: 1.35, minHeight: 28 }}>{entry.students || "+ Ghi học viên"}</div>
                        {entry.memo && <div style={{ fontSize: 11, color: P.soft, marginTop: 3 }}>{entry.memo}</div>}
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
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong>Sửa ô: Tuần {plannerWeek}/{plannerYear} · {activeEditMeta.day.label} · {activeEditMeta.shift.name}</strong>
              <button type="button" onClick={() => setEditingCellKey("")} style={{ background: "none", border: "none", color: P.soft, cursor: "pointer" }}>Đóng</button>
            </div>
            <input placeholder="Ai học buổi này?" value={draftStudents} onChange={(e) => setDraftStudents(e.target.value)} style={inp} />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 8 }}>
              <select value={draftLevel} onChange={(e) => setDraftLevel(e.target.value)} style={inp}>
                <option value="HSK1">HSK1</option><option value="HSK2">HSK2</option><option value="HSK3">HSK3</option><option value="HSK4">HSK4</option><option value="Toán 8">Toán 8</option><option value="Toán 11">Toán 11</option>
              </select>
              <select value={draftStatus} onChange={(e) => setDraftStatus(e.target.value)} style={inp}>
                <option value="Đang học">Đang học</option><option value="Đủ 5 người chờ thử">Đủ 5 người chờ thử</option><option value="Trống ca">Trống ca</option>
              </select>
            </div>
            <input placeholder="Ghi chú bài học / học phí" value={draftMemo} onChange={(e) => setDraftMemo(e.target.value)} style={inp} />
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" onClick={() => savePlannerCell(activeEditMeta.day.id, activeEditMeta.shift)} style={btnMain}>Lưu ô</button>
              <button
                type="button"
                onClick={() => {
                  const key = makePlannerKey(plannerYear, plannerWeek, activeEditMeta.day.id, activeEditMeta.shift.id);
                  setPlannerNotes((prev) => {
                    const next = { ...prev };
                    delete next[key];
                    return next;
                  });
                  setEditingCellKey("");
                }}
                style={btnSub}
              >
                Xóa ô
              </button>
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
          <h1 style={{ margin: 0, fontFamily: '"Playfair Display", serif', color: P.plum }}>Sổ theo dõi học phí (Chỉ Admin)</h1>
          <form onSubmit={handleAdminLogin} style={{ display: "grid", gap: 10 }}>
            <input type="email" required placeholder="Email admin" value={adminEmailInput} onChange={(e) => setAdminEmailInput(e.target.value)} style={inp} />
            <input type="password" required placeholder="Mật khẩu" value={adminPasswordInput} onChange={(e) => setAdminPasswordInput(e.target.value)} style={inp} />
            <button type="submit" disabled={adminLoggingIn} style={btnMain}>Đăng nhập admin</button>
          </form>
          {adminLoginErr && <div style={{ color: "#A62626", fontSize: 13 }}>{adminLoginErr}</div>}
        </section>
      );
    }
    const isMonthlyForm = newStudentPlan === "monthly";
    return (
      <section style={{ ...card, background: `linear-gradient(180deg, ${P.white} 0%, ${P.roseBg} 100%)`, display: "grid", gap: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: P.deep, background: P.pastel, padding: "4px 10px", borderRadius: 999 }}>CHỈ ADMIN</span>
            <h1 style={{ margin: "8px 0 4px", fontFamily: '"Playfair Display", serif', fontSize: 28, color: P.plum }}>Tổng hợp tình trạng nộp học phí</h1>
          </div>
          <button type="button" onClick={() => go("admin-planner")} style={btnSub}>Mở sổ lịch 52 tuần</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12 }}>
          <div style={{ padding: 14, borderRadius: 16, background: P.white, border: `1px solid ${P.border}` }}><div style={{ fontSize: 11, color: P.soft, fontWeight: 700 }}>ĐÃ THU</div><div style={{ fontSize: 18, fontWeight: 700, color: P.availText, marginTop: 4 }}>{vnd(tuitionSummary.totalPaid)}</div></div>
          <div style={{ padding: 14, borderRadius: 16, background: P.white, border: `1px solid ${P.border}` }}><div style={{ fontSize: 11, color: P.soft, fontWeight: 700 }}>CÒN PHẢI THU</div><div style={{ fontSize: 18, fontWeight: 700, color: P.deep, marginTop: 4 }}>{vnd(tuitionSummary.totalRemaining)}</div></div>
          <div style={{ padding: 14, borderRadius: 16, background: P.white, border: `1px solid ${P.border}` }}><div style={{ fontSize: 11, color: P.soft, fontWeight: 700 }}>HV CHƯA ĐỦ</div><div style={{ fontSize: 18, fontWeight: 700, color: P.plum, marginTop: 4 }}>{tuitionSummary.unpaidCount} HV</div></div>
          <div style={{ padding: 14, borderRadius: 16, background: P.pastel, border: `1px solid ${P.pink}` }}><div style={{ fontSize: 11, color: P.plum, fontWeight: 700 }}>CẢNH BÁO ĐỢT 2</div><div style={{ fontSize: 18, fontWeight: 700, color: P.plum, marginTop: 4 }}>{tuitionSummary.phase2Alerts} HV</div></div>
        </div>
        <form onSubmit={handleAddTuitionRecord} style={{ padding: 16, borderRadius: 18, background: P.white, border: `1px solid ${P.pink}`, display: "grid", gap: 10 }}>
          <strong style={{ fontSize: 14, color: P.plum }}>+ Thêm học viên vào sổ học phí</strong>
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
              <div style={{ ...inp, background: P.roseBg, color: P.soft }}>Suy ra: <b>{Math.max(1, Number(newStudentSessionsPerWeek || 0)) * 4} buổi/tháng</b></div>
              <input type="number" min="0" step="10000" required placeholder="Đơn giá/buổi" value={newStudentFeePerSession} onChange={(e) => setNewStudentFeePerSession(e.target.value)} style={inp} />
              <div style={{ ...inp, background: P.roseBg, color: P.availText }}>Dự tính: <b>{vnd(Math.max(1, Number(newStudentSessionsPerWeek || 0)) * 4 * Math.max(0, Number(newStudentFeePerSession || 0)))}</b></div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 10 }}>
              <input type="number" min="0" step="10000" required placeholder="Tổng học phí" value={newStudentTotalFee} onChange={(e) => setNewStudentTotalFee(e.target.value)} style={inp} />
              <input type="number" min="0" step="10000" required placeholder="Đã đóng" value={newStudentPaidFee} onChange={(e) => setNewStudentPaidFee(e.target.value)} style={inp} />
              <input type="number" min="1" required placeholder="Tổng số buổi" value={newStudentSessionsTotal} onChange={(e) => setNewStudentSessionsTotal(e.target.value)} style={inp} />
              <input placeholder="Đợt hiện tại" value={newStudentCycleLabel} onChange={(e) => setNewStudentCycleLabel(e.target.value)} style={inp} />
            </div>
          )}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input placeholder="Ghi chú" value={newStudentNote} onChange={(e) => setNewStudentNote(e.target.value)} style={{ ...inp, flex: 1, minWidth: 220 }} />
            <button type="submit" style={btnMain}>Lưu học viên</button>
          </div>
        </form>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input placeholder="Tìm tên, SĐT..." value={tuitionSearch} onChange={(e) => setTuitionSearch(e.target.value)} style={{ ...inp, width: 220 }} />
          <select value={tuitionSubjectFilter} onChange={(e) => setTuitionSubjectFilter(e.target.value)} style={{ ...inp, width: "auto" }}>
            <option value="ALL">Tất cả môn</option>{SUBJECT_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={tuitionStatusFilter} onChange={(e) => setTuitionStatusFilter(e.target.value)} style={{ ...inp, width: "auto" }}>
            <option value="ALL">Tất cả trạng thái</option><option value="DUE">Chưa đủ</option><option value="PHASE2_ALERT">Chạm buổi 15</option><option value="PAID">Đã thanh toán</option>
          </select>
        </div>
        <div style={{ overflowX: "auto", borderRadius: 18, border: `1px solid ${P.border}`, background: P.white }}>
          <table style={{ width: "100%", minWidth: 920, borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: P.pastel, textAlign: "left" }}>
                <th style={{ padding: 12 }}>Học viên</th><th style={{ padding: 12 }}>Môn</th><th style={{ padding: 12 }}>Hình thức</th><th style={{ padding: 12 }}>Buổi</th><th style={{ padding: 12 }}>Tiền</th><th style={{ padding: 12 }}>Trạng thái</th><th style={{ padding: 12 }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredTuitionRecords.map((r) => {
                const { expected, paid, remaining } = getRecordAmounts(r);
                const isMonthly = r.planType === "monthly";
                return (
                  <tr key={r.id} style={{ borderTop: `1px solid ${P.border}` }}>
                    <td style={{ padding: "11px 12px" }}><b>{r.studentName}</b><div style={{ fontSize: 11, color: P.soft }}>{r.phone || "—"}</div></td>
                    <td style={{ padding: "11px 12px", fontWeight: 600 }}>{r.subject}</td>
                    <td style={{ padding: "11px 12px" }}>{isMonthly ? `Tháng (${vnd(r.feePerSession)}/b)` : r.planType === "lump_sum" ? "1 cục" : "2 đợt"}</td>
                    <td style={{ padding: "11px 12px" }}>
                      <b>{r.sessionsDone}</b>/{r.sessionsTotal}{" "}
                      <button type="button" onClick={() => handleBumpSession(r.id)} style={{ marginLeft: 4, padding: "3px 8px", borderRadius: 8, border: `1px solid ${P.pink}`, background: P.roseBg, color: P.deep, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>+1</button>
                    </td>
                    <td style={{ padding: "11px 12px" }}><div>Tổng: {vnd(expected)}</div><div style={{ fontSize: 11, color: P.availText }}>Đã thu: {vnd(paid)}</div></td>
                    <td style={{ padding: "11px 12px", fontWeight: 700, color: remaining > 0 ? P.deep : P.availText }}>{remaining > 0 ? `Còn ${vnd(remaining)}` : "Đã đủ"}</td>
                    <td style={{ padding: "11px 12px" }}>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {remaining > 0 && <button type="button" onClick={() => handleRecordInstallment(r.id, "full_100")} style={{ padding: "5px 8px", borderRadius: 8, border: "none", background: P.deep, color: P.white, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>Đủ 100%</button>}
                        {isMonthly && <button type="button" onClick={() => handleRecordInstallment(r.id, "reset_month")} style={{ padding: "5px 8px", borderRadius: 8, border: `1px solid ${P.pink}`, background: P.pastel, fontSize: 11, cursor: "pointer" }}>Tháng mới</button>}
                        <button type="button" onClick={() => handleDeleteTuitionRecord(r.id)} style={{ padding: "5px 8px", borderRadius: 8, border: `1px solid ${P.border}`, background: P.white, color: P.soft, fontSize: 11, cursor: "pointer" }}>Xóa</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {tuitionNotice && <div style={{ padding: 12, borderRadius: 12, background: P.pastel, fontWeight: 600, fontSize: 13 }}>{tuitionNotice}</div>}
      </section>
    );
  };

  const renderFlashcardSection = ({ requireStudentAuth = false } = {}) => {
    if (requireStudentAuth && !auth && !isVerifiedAdmin) {
      return (
        <section style={{ ...card, background: P.roseBg, display: "grid", gap: 10 }}>
          <strong style={{ fontSize: 16, color: P.plum }}>Bộ Flashcard dành cho học viên được cấp quyền</strong>
          <p style={{ margin: 0, fontSize: 13.5, color: P.soft }}>Xác thực email hoặc mã học viên ở Trang chủ hoặc Đăng nhập để xem bộ Flashcard được giao.</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" onClick={() => go("home")} style={btnMain}>Xác thực ở Trang chủ</button>
            <button type="button" onClick={() => go("login")} style={btnSub}>Đăng nhập</button>
          </div>
        </section>
      );
    }
    const activeDeckObj = decks.find((d) => d.id === fcDeckFilter);
    const readyBulkCount = bulkRows.filter((r) => r.hanzi.trim() && r.meaning.trim()).length;
    return (
      <section id="flashcard-builder" style={{ ...card, background: `linear-gradient(180deg, ${P.white} 0%, ${P.roseBg} 100%)`, display: "grid", gap: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: P.deep, background: P.pastel, padding: "4px 10px", borderRadius: 999 }}>
              FLASHCARD PHÂN TẦNG · {learnedCount}/{flashcards.length} ĐÃ THUỘC · PINYIN MỌI CẤP ĐỘ
            </span>
            <h2 style={{ margin: "10px 0 4px", fontFamily: '"Playfair Display", serif', fontSize: 26, color: P.plum }}>Tạo bộ Flashcard theo HSK & Tập con</h2>
            <p style={{ margin: 0, color: P.soft, fontSize: 13.5 }}>
              {activeDeckObj ? `${activeDeckObj.level} · ${activeDeckObj.title}` : fcLevelFilter !== "ALL" ? `Tất cả tập con của ${fcLevelFilter}` : "Tất cả cấp độ"} · Tự động Pinyin cho cả từ nâng cao.
            </p>
          </div>
          <button type="button" onClick={handleShuffleFlashcards} style={btnSub}>Trộn thẻ</button>
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: P.soft }}>Cấp độ:</span>
            {["ALL", ...HSK_LEVELS].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => { setFcLevelFilter(lvl); setFcDeckFilter("ALL"); setFcIndex(0); setFcFlipped(false); }}
                style={{ padding: "6px 14px", borderRadius: 999, border: `1px solid ${fcLevelFilter === lvl ? P.deep : P.pink}`, background: fcLevelFilter === lvl ? P.deep : P.white, color: fcLevelFilter === lvl ? P.white : P.ink, fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}
              >
                {lvl === "ALL" ? `Tất cả (${flashcards.length})` : `${lvl} (${flashcards.filter((f) => f.level === lvl).length})`}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: P.soft }}>Tập con:</span>
            <button type="button" onClick={() => { setFcDeckFilter("ALL"); setFcIndex(0); setFcFlipped(false); }} style={{ padding: "5px 12px", borderRadius: 999, border: `1px solid ${fcDeckFilter === "ALL" ? P.deep : P.border}`, background: fcDeckFilter === "ALL" ? P.pastel : P.white, color: P.plum, fontWeight: 600, fontSize: 12, cursor: "pointer" }}>
              Tất cả bài
            </button>
            {decksInLevel.map((d) => {
              const count = flashcards.filter((f) => f.deckId === d.id).length;
              return (
                <button key={d.id} type="button" onClick={() => { setFcDeckFilter(d.id); setFcIndex(0); setFcFlipped(false); }} style={{ padding: "5px 12px", borderRadius: 999, border: `1px solid ${fcDeckFilter === d.id ? P.deep : P.pink}`, background: fcDeckFilter === d.id ? P.pastel : P.white, color: P.plum, fontWeight: 600, fontSize: 12, cursor: "pointer" }}>
                  {fcLevelFilter === "ALL" ? `${d.level} · ` : ""}{d.title} ({count})
                </button>
              );
            })}
          </div>
        </div>
        {currentCard ? (
          <div style={{ display: "grid", gap: 12, maxWidth: 620, margin: "0 auto", width: "100%" }}>
            <div onClick={() => setFcFlipped((v) => !v)} style={{ minHeight: 220, borderRadius: 24, padding: isMobile ? 20 : 28, cursor: "pointer", background: fcFlipped ? `linear-gradient(135deg, ${P.pastel} 0%, ${P.roseBg} 100%)` : P.white, border: `1.5px solid ${P.pink}`, boxShadow: "0 12px 28px rgba(198,120,156,0.12)", display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "center", textAlign: "center" }}>
              <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12, color: P.soft }}>
                <span style={{ padding: "3px 10px", borderRadius: 999, background: P.pastel, color: P.availText, fontWeight: 700 }}>{currentCard.level} · {decks.find((d) => d.id === currentCard.deckId)?.title || "Bài học"}</span>
                <span>{fcFlipped ? "Mặt sau" : "Mặt trước"}</span>
              </div>
              {!fcFlipped ? (
                <div style={{ margin: "16px 0" }}>
                  <div style={{ fontFamily: '"Noto Serif SC", "Playfair Display", serif', fontSize: isMobile ? 42 : 52, color: P.plum, fontWeight: 500 }}>{currentCard.hanzi}</div>
                  <div style={{ fontSize: 13, color: P.soft, marginTop: 8 }}>Chạm vào thẻ để xem Pinyin & nghĩa</div>
                </div>
              ) : (
                <div style={{ margin: "12px 0", display: "grid", gap: 6 }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: P.plum }}>{currentCard.hanzi}</div>
                  <div style={{ fontSize: 16, fontStyle: "italic", color: P.deep }}>{currentCard.pinyin || "—"}</div>
                  <div style={{ fontSize: 18, fontWeight: 600, color: P.ink }}>{currentCard.meaning}</div>
                  {currentCard.example && <div style={{ fontSize: 13, color: P.soft, marginTop: 4 }}>Ví dụ: {currentCard.example}</div>}
                </div>
              )}
              <div style={{ fontSize: 11.5, color: P.soft }}>Thẻ {(fcIndex % filteredFlashcards.length) + 1} / {filteredFlashcards.length}</div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
              <button type="button" onClick={() => { setFcIndex((i) => (i - 1 + filteredFlashcards.length) % filteredFlashcards.length); setFcFlipped(false); }} style={btnSub}>← Thẻ trước</button>
              <button type="button" onClick={() => speakChinese(currentCard.hanzi)} style={btnSub}>🔊 Nghe</button>
              <button type="button" onClick={() => handleToggleLearned(currentCard.id)} style={btnSub}>{currentCard.learned ? "✓ Đã thuộc" : "Đánh dấu đã thuộc"}</button>
              <button type="button" onClick={() => { setFcIndex((i) => (i + 1) % filteredFlashcards.length); setFcFlipped(false); }} style={btnMain}>Tiếp theo →</button>
              <button type="button" onClick={() => handleDeleteFlashcard(currentCard.id)} style={{ ...btnSub, color: P.deep }}>Xóa thẻ</button>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: "center", color: P.soft, padding: 16 }}>Chưa có thẻ nào trong bộ lọc này.</div>
        )}
        <form onSubmit={handleCreateDeck} style={{ padding: 16, borderRadius: 18, background: P.white, border: `1px solid ${P.border}`, display: "grid", gap: 10 }}>
          <strong style={{ fontSize: 14, color: P.plum }}>+ Tạo tập con (Bài 1, Bài 2...) theo cấp độ</strong>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <select value={newDeckLevel} onChange={(e) => setNewDeckLevel(e.target.value)} style={{ ...inp, width: "auto" }}>{HSK_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}</select>
            <input placeholder="Tên bài (vd: Bài 3)" value={newDeckUnit} onChange={(e) => setNewDeckUnit(e.target.value)} style={{ ...inp, width: 140 }} />
            <input placeholder="Chủ đề ngắn (vd: Hỏi đường - tùy chọn)" value={newDeckTitle} onChange={(e) => setNewDeckTitle(e.target.value)} style={{ ...inp, flex: 1, minWidth: 200 }} />
            <button type="submit" style={btnSub}>Tạo tập con</button>
          </div>
        </form>
        <div style={{ padding: 16, borderRadius: 18, background: P.white, border: `1px solid ${P.pink}`, display: "grid", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <button type="button" onClick={() => setFcMode("bulk")} style={{ padding: "7px 14px", borderRadius: 999, border: `1px solid ${fcMode === "bulk" ? P.deep : P.pink}`, background: fcMode === "bulk" ? P.deep : P.roseBg, color: fcMode === "bulk" ? P.white : P.plum, fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}>Tạo hàng loạt ({bulkRows.length} hàng)</button>
              <button type="button" onClick={() => setFcMode("single")} style={{ padding: "7px 14px", borderRadius: 999, border: `1px solid ${fcMode === "single" ? P.deep : P.pink}`, background: fcMode === "single" ? P.deep : P.roseBg, color: fcMode === "single" ? P.white : P.plum, fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}>Thêm từng thẻ</button>
            </div>
            <select value={fcTargetDeckId} onChange={(e) => setFcTargetDeckId(e.target.value)} style={{ ...inp, width: "auto", minWidth: 220 }}>
              {decks.map((d) => <option key={d.id} value={d.id}>{d.level} · {d.title}</option>)}
            </select>
          </div>
          {fcMode === "bulk" ? (
            <form onSubmit={handleBulkGridSubmit} style={{ display: "grid", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <span style={{ fontSize: 12.5, color: P.soft }}>Mỗi hàng là 1 thẻ. Gõ <b>Chữ Hán</b> là tự ra <b>Pinyin</b>.</span>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <button type="button" onClick={autoFillAllBulkPinyin} style={{ ...btnSub, padding: "5px 11px", fontSize: 12 }}>Tự điền lại Pinyin</button>
                  <button type="button" onClick={() => addBulkRows(1)} style={{ ...btnSub, padding: "5px 11px", fontSize: 12 }}>+ 1 hàng</button>
                  <button type="button" onClick={() => addBulkRows(5)} style={{ ...btnSub, padding: "5px 11px", fontSize: 12 }}>+ 5 hàng</button>
                </div>
              </div>
              <div style={{ display: "grid", gap: 8 }}>
                {bulkRows.map((row, idx) => (
                  <div key={row.id} style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "34px repeat(4, minmax(0, 1fr)) 36px", gap: 8, alignItems: "center", padding: 10, borderRadius: 14, background: P.bg, border: `1px solid ${P.border}` }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: P.soft, textAlign: "center" }}>{idx + 1}</span>
                    <input placeholder="Chữ Hán (vd: 愚蠢)" value={row.hanzi} onChange={(e) => updateBulkRow(row.id, { hanzi: e.target.value })} style={{ ...inp, background: P.white }} />
                    <input placeholder="Pinyin (tự điền)" value={row.pinyin} onChange={(e) => updateBulkRow(row.id, { pinyinManual: true, pinyin: e.target.value })} style={{ ...inp, background: P.white }} />
                    <input placeholder="Nghĩa tiếng Việt" value={row.meaning} onChange={(e) => updateBulkRow(row.id, { meaning: e.target.value })} style={{ ...inp, background: P.white }} />
                    <input placeholder="Ví dụ (tùy chọn)" value={row.example} onChange={(e) => updateBulkRow(row.id, { example: e.target.value })} style={{ ...inp, background: P.white }} />
                    <button type="button" title="Xóa hàng" onClick={() => removeBulkRow(row.id)} style={{ height: 38, borderRadius: 10, border: `1px solid ${P.border}`, background: P.white, color: P.deep, fontWeight: 700, cursor: "pointer" }}>×</button>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginTop: 4 }}>
                <span style={{ fontSize: 12.5, color: P.soft }}>Sẵn sàng lưu: <b>{readyBulkCount}</b> / {bulkRows.length} hàng</span>
                <button type="submit" style={btnMain}>Lưu tất cả thẻ</button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleAddFlashcard} style={{ display: "grid", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button type="button" onClick={handleAutoFillPinyin} style={{ ...btnSub, padding: "5px 11px", fontSize: 12 }}>Tự điền lại Pinyin</button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
                <input required placeholder="Chữ Hán (vd: 告别)" value={fcHanzi} onChange={(e) => handleHanziChange(e.target.value)} style={inp} />
                <input placeholder="Pinyin (tự điền, có thể sửa)" value={fcPinyin} onChange={(e) => { setFcPinyinManual(true); setFcPinyin(e.target.value); }} style={inp} />
                <input required placeholder="Nghĩa tiếng Việt (vd: Từ biệt)" value={fcMeaning} onChange={(e) => setFcMeaning(e.target.value)} style={inp} />
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <input placeholder="Câu ví dụ (tùy chọn)" value={fcExample} onChange={(e) => setFcExample(e.target.value)} style={{ ...inp, flex: 1, minWidth: 220 }} />
                <button type="submit" style={btnMain}>Thêm thẻ</button>
              </div>
            </form>
          )}
          {fcNotice && <div style={{ fontSize: 13, color: P.deep, fontWeight: 600 }}>{fcNotice}</div>}
        </div>
      </section>
    );
  };

  const renderEmailAccessSection = () => (
    <section id="email-access" style={{ background: P.roseBg, padding: "72px 24px", borderTop: `1px solid ${P.border}` }}>
      <div style={{ maxWidth: 1020, margin: "0 auto", display: "grid", gap: 22 }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 2.2, color: P.soft, fontWeight: 600, marginBottom: 10 }}>QUYỀN TRUY CẬP HỌC VIÊN · XÁC THỰC MÁY CHỦ</div>
          <h2 style={{ margin: 0, fontFamily: '"Playfair Display", serif', fontSize: "clamp(26px, 3.6vw, 34px)", color: P.plum, fontWeight: 500 }}>Kiểm tra quyền học & cấp quyền cho học viên</h2>
          <p style={{ margin: "8px 0 0", color: P.soft, fontSize: 14 }}>Học viên nhập email hoặc mã học viên đã được Lylia cấp quyền để mở khu vực học tập & tập Flashcard.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 18 }}>
          <form onSubmit={handleCheckStudentEmail} style={{ ...card, display: "grid", gap: 12, alignContent: "start" }}>
            <strong style={{ fontSize: 15, color: P.plum }}>Học viên kiểm tra quyền truy cập</strong>
            <input type="email" placeholder="Email học viên đã đăng ký" value={studentCheckEmail} onChange={(e) => setStudentCheckEmail(e.target.value)} style={inp} />
            <input placeholder="Mã học viên (nếu có, vd: LYLIA-HSK1-N01)" value={studentCheckCode} onChange={(e) => setStudentCheckCode(e.target.value)} style={inp} />
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button type="submit" disabled={checkingStudent} style={btnMain}>{checkingStudent ? "Đang kiểm tra..." : "Kiểm tra & Vào học"}</button>
              {auth && <button type="button" onClick={() => go("portal")} style={btnSub}>Mở khu vực học tập</button>}
            </div>
            {studentCheckStatus && (
              <div style={{ padding: 12, borderRadius: 12, fontSize: 13, fontWeight: 600, background: studentCheckStatus.ok ? P.availBg : P.pastel, color: studentCheckStatus.ok ? P.availText : P.deep }}>
                {studentCheckStatus.message}
              </div>
            )}
          </form>
          <div style={{ ...card, display: "grid", gap: 12, alignContent: "start" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <strong style={{ fontSize: 15, color: P.plum }}>Quản lý cấp quyền học viên (Chỉ Admin)</strong>
              {!isVerifiedAdmin && <button type="button" onClick={() => setShowAdminLogin(true)} style={{ ...btnSub, padding: "5px 11px", fontSize: 12 }}>Đăng nhập Admin</button>}
            </div>
            {renderAdminLoginBox()}
            {isVerifiedAdmin ? (
              <>
                <form onSubmit={handleGrantEmailAccess} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <input type="email" required placeholder="Email học viên" value={grantEmailInput} onChange={(e) => setGrantEmailInput(e.target.value)} style={{ ...inp, flex: 1, minWidth: 160 }} />
                  <select value={grantCourseId} onChange={(e) => setGrantCourseId(e.target.value)} style={{ ...inp, width: "auto" }}>{ALL.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
                  <select value={grantDeckId} onChange={(e) => setGrantDeckId(e.target.value)} style={{ ...inp, width: "auto" }}>
                    <option value="ALL">Tất cả tập con</option>{decks.map((d) => <option key={d.id} value={d.id}>{d.level} · {d.title}</option>)}
                  </select>
                  <button type="submit" style={btnMain}>Cấp quyền</button>
                </form>
                <div style={{ display: "grid", gap: 8, maxHeight: 210, overflowY: "auto" }}>
                  {allowedEmails.length === 0 ? (
                    <div style={{ fontSize: 13, color: P.soft }}>Chưa có danh sách email từ máy chủ.</div>
                  ) : (
                    allowedEmails.map((item) => {
                      const course = ALL.find((c) => c.id === item.courseId) || COURSES[0];
                      const deck = decks.find((d) => d.id === item.deckId);
                      return (
                        <div key={item.email} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "9px 12px", borderRadius: 12, border: `1px solid ${P.border}`, background: P.bg, fontSize: 13 }}>
                          <div><strong style={{ color: P.plum }}>{item.email}</strong><span style={{ color: P.soft, marginLeft: 8 }}>· {course.label} · {deck ? `${deck.level} · ${deck.title}` : "Tất cả tập con"}</span></div>
                          <button type="button" onClick={() => handleRevokeEmailAccess(item.email)} style={{ padding: "4px 9px", borderRadius: 8, border: `1px solid ${P.border}`, background: P.white, color: P.deep, fontSize: 11.5, cursor: "pointer" }}>Thu hồi</button>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            ) : (
              <div style={{ fontSize: 13, color: P.soft, lineHeight: 1.6 }}>Danh sách email học viên được bảo vệ trên máy chủ. Đăng nhập Admin để xem, cấp hoặc thu hồi quyền.</div>
            )}
            {grantNotice && <div style={{ fontSize: 12.5, color: P.deep, fontWeight: 600 }}>{grantNotice}</div>}
          </div>
        </div>
      </div>
    </section>
  );

  const renderHomeLanding = () => (
    <div style={{ display: "grid", gap: 0 }}>
      <section style={{ background: `radial-gradient(circle at 12% 35%, ${P.pastel} 0%, transparent 45%), radial-gradient(circle at 90% 18%, #FFEAF3 0%, transparent 48%), linear-gradient(180deg, ${P.white} 0%, ${P.bg} 100%)`, padding: "76px 24px 88px" }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <div style={{ fontSize: 11, letterSpacing: 2.2, color: P.soft, fontWeight: 600, marginBottom: 18 }}>LỚP TIẾNG TRUNG · HSK 3.0</div>
          <h1 style={{ margin: 0, fontFamily: '"Playfair Display", serif', fontSize: "clamp(38px, 6.2vw, 64px)", lineHeight: 1.12, color: P.plum, fontWeight: 500, maxWidth: 680 }}>
            Chào mừng bạn đến với <em style={{ fontStyle: "italic", fontWeight: 400 }}>Lylia Chinese</em>
          </h1>
          <p style={{ margin: "22px 0 30px", color: P.soft, fontSize: 16, lineHeight: 1.75, maxWidth: 520 }}>
            Hành trình chinh phục tiếng Trung bắt đầu từ những bước nhỏ. Lylia Chinese đồng hành cùng bạn xây dựng nền tảng vững chắc và tự tin sử dụng tiếng Trung.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <button type="button" onClick={scrollToHomePricing} style={{ padding: "13px 26px", borderRadius: 999, border: "none", background: P.deep, color: P.white, fontWeight: 600, fontSize: 14, cursor: "pointer" }}>Khám phá khóa học</button>
            <button type="button" onClick={() => go("flashcards")} style={{ padding: "13px 22px", borderRadius: 999, border: `1px solid ${P.pink}`, background: P.white, color: P.plum, fontWeight: 600, fontSize: 14, cursor: "pointer" }}>Tạo Flashcard</button>
            <button type="button" onClick={() => go("schedule")} style={{ padding: "13px 22px", borderRadius: 999, border: `1px solid ${P.pink}`, background: P.roseBg, color: P.plum, fontWeight: 600, fontSize: 14, cursor: "pointer" }}>Xem lịch học</button>
          </div>
        </div>
      </section>
      <section style={{ background: P.white, padding: "76px 24px", textAlign: "center", borderTop: `1px solid ${P.border}` }}>
        <div style={{ maxWidth: 780, margin: "0 auto" }}>
          <div style={{ fontSize: 11, letterSpacing: 2.6, color: P.soft, fontWeight: 600, marginBottom: 16 }}>SLOGAN</div>
          <div style={{ fontFamily: '"Noto Serif SC", "Playfair Display", serif', fontSize: "clamp(28px, 4.6vw, 46px)", color: P.plum, fontWeight: 500, letterSpacing: 1.5 }}>学好中文，遇见更好的自己。</div>
          <div style={{ marginTop: 14, fontSize: 14, color: P.soft, fontStyle: "italic" }}>Xué hǎo Zhōngwén, yùjiàn gèng hǎo de zìjǐ.</div>
        </div>
      </section>
      <section id="home-pricing" style={{ background: P.roseBg, padding: "76px 24px", borderTop: `1px solid ${P.border}` }}>
        <div style={{ maxWidth: 1020, margin: "0 auto" }}>
          <div style={{ fontSize: 11, letterSpacing: 2.2, color: P.soft, fontWeight: 600, marginBottom: 12 }}>KHÓA HỌC & HỌC PHÍ</div>
          <h2 style={{ margin: 0, fontFamily: '"Playfair Display", serif', fontSize: "clamp(28px, 4vw, 38px)", color: P.plum, fontWeight: 500 }}>Bốn cấp độ, một lộ trình rõ ràng</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(215px, 1fr))", gap: 16, marginTop: 28 }}>
            {COURSES.map((c) => (
              <div key={c.id} onClick={() => { setSelectedId(c.id); go("register-course"); }} style={{ ...card, cursor: "pointer", display: "grid", gap: 12 }}>
                <div><div style={{ fontFamily: '"Playfair Display", serif', fontSize: 22, color: P.plum }}>{c.label}</div><div style={{ fontSize: 12, color: P.soft }}>{c.edition}</div></div>
                <div><div style={{ fontSize: 12, color: P.soft }}>Nhóm 3–5 người</div><div style={{ fontSize: 20, fontWeight: 700, color: P.plum }}>{feeShort(c.groupFee)}</div></div>
                <div><div style={{ fontSize: 12, color: P.soft }}>Học riêng 1–1</div><div style={{ fontSize: 16, fontWeight: 600, color: P.ink }}>{feeShort(c.oneFee)}</div></div>
              </div>
            ))}
          </div>
          <div onClick={() => { setSelectedId(COMBO.id); go("register-course"); }} style={{ marginTop: 18, borderRadius: 20, padding: "24px 28px", background: `linear-gradient(90deg, ${P.pastel} 0%, #FFEAF3 100%)`, border: `1px solid ${P.pink}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 18, cursor: "pointer" }}>
            <div><div style={{ fontFamily: '"Playfair Display", serif', fontSize: 22, color: P.plum }}>{COMBO.label}</div><div style={{ fontSize: 13, color: P.soft }}>{COMBO.breakdown}</div></div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
              <span style={{ fontSize: 24, fontWeight: 700, color: P.plum }}>{feeShort(COMBO.groupFee)}</span><span style={{ fontSize: 12, color: P.soft }}>nhóm 3–5</span><span style={{ color: P.pink }}>·</span><span style={{ fontSize: 20, fontWeight: 600, color: P.ink }}>{feeShort(COMBO.oneFee)}</span><span style={{ fontSize: 12, color: P.soft }}>1–1</span>
            </div>
          </div>
        </div>
      </section>
      {renderEmailAccessSection()}
      <section style={{ background: P.bg, padding: "72px 24px", borderTop: `1px solid ${P.border}` }}>
        <div style={{ maxWidth: 1020, margin: "0 auto" }}>{renderFlashcardSection({ requireStudentAuth: false })}</div>
      </section>
      <section style={{ background: P.roseBg, padding: "72px 24px", borderTop: `1px solid ${P.border}` }}>
        <div style={{ maxWidth: 1020, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
          {SAMPLE_WORDS.map((w) => (
            <div key={w.hanzi} onClick={() => speakChinese(w.hanzi)} style={{ ...card, textAlign: "center", cursor: "pointer" }}>
              <div style={{ fontFamily: '"Noto Serif SC", "Playfair Display", serif', fontSize: 34, color: P.plum }}>{w.hanzi}</div>
              <div style={{ marginTop: 10, fontSize: 14, color: P.soft, fontStyle: "italic" }}>{w.pinyin}</div>
              <div style={{ marginTop: 4, fontSize: 13, color: P.ink }}>{w.meaning}</div>
            </div>
          ))}
        </div>
      </section>
      <footer style={{ background: P.pastel, borderTop: `1px solid ${P.pink}`, padding: "28px 24px" }}>
        <div style={{ maxWidth: 1020, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div><div style={{ fontFamily: '"Playfair Display", serif', fontSize: 13, letterSpacing: 2.2, color: P.plum }}>LYLIA CHINESE</div><div style={{ fontSize: 11, color: P.soft }}>莉莉中文</div></div>
          <div style={{ textAlign: "right", fontSize: 12, color: P.soft }}><div style={{ color: P.plum, fontWeight: 500 }}>学好中文，遇见更好的自己。</div></div>
        </div>
      </footer>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(180deg, ${P.bg} 0%, ${P.roseBg} 50%, ${P.bg} 100%)`, color: P.ink, fontFamily: '"Be Vietnam Pro", sans-serif' }}>
      <header style={{ position: "sticky", top: 0, zIndex: 20, background: "rgba(255,248,252,0.94)", backdropFilter: "blur(8px)", borderBottom: `1px solid ${P.border}` }}>
        <div style={{ maxWidth: 1040, margin: "0 auto", padding: "12px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <button type="button" onClick={() => go("home")} style={{ background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
            <div style={{ fontFamily: '"Playfair Display", serif', fontSize: 15, letterSpacing: 2, color: P.plum, fontWeight: 600 }}>LYLIA CHINESE</div>
            <div style={{ fontSize: 10, color: P.soft }}>莉莉中文</div>
          </button>
          {!isMobile ? (
            <nav style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              {NAV.map(([r, l]) => (
                <button key={r} type="button" onClick={() => go(r)} style={{ padding: "7px 12px", borderRadius: 999, border: "none", cursor: "pointer", background: route === r ? P.pastel : "transparent", color: route === r ? P.plum : P.soft, fontWeight: route === r ? 600 : 500, fontSize: 13 }}>
                  {l}
                </button>
              ))}
              {isVerifiedAdmin && (
                <>
                  <button type="button" onClick={() => go("admin-tuition")} style={{ padding: "7px 12px", borderRadius: 999, border: `1px solid ${P.deep}`, background: route === "admin-tuition" ? P.deep : P.roseBg, color: route === "admin-tuition" ? P.white : P.deep, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Học phí</button>
                  <button type="button" onClick={() => go("admin-planner")} style={{ padding: "7px 12px", borderRadius: 999, border: `1px solid ${P.deep}`, background: route === "admin-planner" ? P.deep : P.roseBg, color: route === "admin-planner" ? P.white : P.deep, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Sổ lịch Admin</button>
                </>
              )}
              <button type="button" onClick={() => go(auth ? "portal" : "login")} style={{ ...btnSub, padding: "7px 13px", borderRadius: 999, fontSize: 13 }}>
                {auth ? "Học viên" : "Đăng nhập"}
              </button>
            </nav>
          ) : (
            <button type="button" onClick={() => setMobileMenuOpen((v) => !v)} style={{ ...btnSub, padding: "8px 14px", borderRadius: 999, fontSize: 13 }}>
              {mobileMenuOpen ? "Đóng" : "Menu"}
            </button>
          )}
        </div>
        {isMobile && mobileMenuOpen && (
          <div style={{ padding: "10px 20px 16px", borderTop: `1px solid ${P.border}`, background: P.white, display: "grid", gap: 6 }}>
            {NAV.map(([r, l]) => (
              <button key={r} type="button" onClick={() => go(r)} style={{ textAlign: "left", padding: "10px 14px", borderRadius: 12, border: "none", background: route === r ? P.pastel : P.bg, color: P.plum, fontWeight: route === r ? 700 : 500, fontSize: 14 }}>{l}</button>
            ))}
            {isVerifiedAdmin && (
              <>
                <button type="button" onClick={() => go("admin-tuition")} style={{ ...btnMain, textAlign: "left" }}>Học phí (Admin)</button>
                <button type="button" onClick={() => go("admin-planner")} style={{ ...btnSub, textAlign: "left" }}>Sổ lịch Admin</button>
              </>
            )}
            <button type="button" onClick={() => go(auth ? "portal" : "login")} style={{ ...btnSub, textAlign: "left" }}>{auth ? "Khu vực học viên" : "Đăng nhập học viên"}</button>
          </div>
        )}
      </header>

      {route === "home" ? (
        <main>{renderHomeLanding()}</main>
      ) : (
        <main style={{ maxWidth: 1000, margin: "0 auto", padding: isMobile ? "20px 14px 56px" : "32px 20px 64px", display: "grid", gap: 22 }}>
          {route === "flashcards" && renderFlashcardSection({ requireStudentAuth: false })}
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
              <div style={{ ...card, background: P.pastel, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                <div><strong style={{ fontSize: 18, color: P.plum }}>{COMBO.label}</strong><div style={{ fontSize: 13, color: P.soft }}>{COMBO.breakdown}</div></div>
                <button type="button" onClick={() => { setSelectedId(COMBO.id); go("register-course"); }} style={btnMain}>Đăng ký gói</button>
              </div>
            </section>
          )}
          {route === "course" && (
            <section style={card}>
              <h1 style={{ margin: "0 0 8px", fontFamily: '"Playfair Display", serif', color: P.plum }}>{detail.label} ({detail.edition})</h1>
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
                    <p style={{ color: P.soft, margin: 0 }}>LYLIA CHINESE · Đồng hành từ HSK1 đến HSK4.</p>
                  </div>
                </div>
              </section>
              {renderFlashcardSection({ requireStudentAuth: false })}
            </div>
          )}
          {route === "materials" && (
            <section style={{ ...card, display: "grid", gap: 18, background: `linear-gradient(180deg, ${P.white} 0%, ${P.roseBg} 100%)` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                <div>
                  <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: P.deep, background: P.pastel, padding: "4px 10px", borderRadius: 999 }}>LYLIA CHINESE · NOTION PUBLIC</span>
                  <h1 style={{ margin: "8px 0 4px", fontFamily: '"Playfair Display", serif', fontSize: 28, color: P.plum }}>Kho học liệu & Bài tập</h1>
                </div>
                <a href={NOTION_PUBLIC_URL} target="_blank" rel="noreferrer" style={btnMain}>Mở Notion Public</a>
              </div>
              {renderNotionEmbed(NOTION_PUBLIC_URL, "Lylia Chinese Notion Public")}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {HSK_HUBS.map((h) => (
                  <button key={h.level} type="button" onClick={() => setSelectedHubLevel(h.level)} style={{ padding: "8px 16px", borderRadius: 999, border: `1px solid ${selectedHubLevel === h.level ? P.deep : P.pink}`, background: selectedHubLevel === h.level ? P.deep : P.white, color: selectedHubLevel === h.level ? P.white : P.ink, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>{h.level}</button>
                ))}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14 }}>
                <div style={{ padding: 18, borderRadius: 18, background: P.white, border: `1px solid ${P.border}`, display: "grid", gap: 6 }}><span style={{ fontSize: 12, fontWeight: 700, color: P.deep }}>SLIDE BÀI GIẢNG</span><strong>{activeHub.level} · {activeHub.title}</strong><span style={{ fontSize: 13, color: P.soft }}>{activeHub.slideNote}</span></div>
                <div style={{ padding: 18, borderRadius: 18, background: P.white, border: `1px solid ${P.border}`, display: "grid", gap: 6 }}><span style={{ fontSize: 12, fontWeight: 700, color: P.deep }}>BÀI TẬP & ĐÁP ÁN</span><strong>Luyện theo kỹ năng</strong><span style={{ fontSize: 13, color: P.soft }}>{activeHub.exerciseNote}</span></div>
                <div style={{ padding: 18, borderRadius: 18, background: P.white, border: `1px solid ${P.border}`, display: "grid", gap: 6 }}><span style={{ fontSize: 12, fontWeight: 700, color: P.deep }}>ĐỀ THI & DẠNG ĐỀ</span><strong>Bộ đề kiểm tra</strong><span style={{ fontSize: 13, color: P.soft }}>{activeHub.examNote}</span></div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, padding: 16, borderRadius: 16, background: P.white, border: `1px solid ${P.pink}` }}>
                <div style={{ fontSize: 13, color: P.soft }}>
                  Cần xem thư mục Drive cũ?{" "}
                  <a href={PUBLIC_DRIVE_ID ? `https://drive.google.com/drive/folders/${PUBLIC_DRIVE_ID}` : "https://drive.google.com"} target="_blank" rel="noreferrer" style={{ color: P.deep, fontWeight: 600 }}>Mở Google Drive chung</a>
                </div>
                <a href={NOTION_PUBLIC_URL} target="_blank" rel="noreferrer" style={btnSub}>Vào trang Notion {activeHub.level}</a>
              </div>
            </section>
          )}
          {route === "register-course" && (
            <section style={card}>
              <h1 style={{ margin: "0 0 8px", fontFamily: '"Playfair Display", serif', color: P.plum }}>Đăng ký khóa học</h1>
              <form onSubmit={onSubmitCourse} style={{ display: "grid", gap: 12 }}>
                <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} style={inp}>{ALL.map((c) => <option key={c.id} value={c.id}>{c.label} ({c.sessions} buổi)</option>)}</select>
                <select value={mode} onChange={(e) => setMode(e.target.value)} style={inp}><option value="group">Nhóm 3–5 người</option><option value="one">1:1</option></select>
                <div style={{ fontSize: 13, color: P.deep, fontWeight: 600 }}>Học phí dự kiến: {vnd(fee)}</div>
                <input required placeholder="Họ và tên" value={name} onChange={(e) => setName(e.target.value)} style={inp} />
                <input required type="tel" placeholder="Số điện thoại / Zalo" value={phone} onChange={(e) => setPhone(e.target.value)} style={inp} />
                <input type="email" placeholder="Email (tùy chọn)" value={email} onChange={(e) => setEmail(e.target.value)} style={inp} />
                <input placeholder="Ghi chú" value={note} onChange={(e) => setNote(e.target.value)} style={inp} />
                <div style={{ display: "grid", gap: 8, padding: 12, borderRadius: 14, border: `1px solid ${P.border}`, background: P.bg }}>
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
              {msg && <p style={{ color: msgOk ? P.availText : "#9B2C4B", background: msgOk ? P.availBg : "#FFE8EE", padding: "10px 14px", borderRadius: 12, marginTop: 12, fontWeight: 600 }}>{msg}</p>}
            </section>
          )}
          {route === "login" && (
            <section style={{ ...card, maxWidth: 480 }}>
              <h1 style={{ margin: "0 0 10px", fontFamily: '"Playfair Display", serif', color: P.plum }}>Đăng nhập học viên</h1>
              <form onSubmit={handleLogin} style={{ display: "grid", gap: 12 }}>
                <input type="email" placeholder="Email đã được cấp quyền" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} style={inp} />
                <input placeholder="Mã học viên (nếu có, vd: LYLIA-HSK1-N01)" value={loginCode} onChange={(e) => setLoginCode(e.target.value)} style={inp} />
                <button type="submit" disabled={loginBusy} style={btnMain}>{loginBusy ? "Đang xác thực..." : "Vào khu vực học tập"}</button>
              </form>
              {loginErr && <p style={{ color: "#9B2C4B", marginTop: 10 }}>{loginErr}</p>}
            </section>
          )}
          {route === "portal" && (
            <div style={{ display: "grid", gap: 22 }}>
              <section style={{ ...card, display: "grid", gap: 16, background: `linear-gradient(180deg, ${P.white} 0%, ${P.roseBg} 100%)` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <h1 style={{ margin: 0, fontFamily: '"Playfair Display", serif', color: P.plum }}>Khu vực học tập</h1>
                    {auth && <p style={{ margin: "4px 0 0" }}>Quyền: <b>{auth.email || auth.code}</b> · Khóa: <b>{auth.course.label}</b></p>}
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {auth && <a href={NOTION_STUDENT_URL} target="_blank" rel="noreferrer" style={btnMain}>Mở Notion bài tập</a>}
                    {auth && <button type="button" onClick={handleStudentLogout} style={btnSub}>Đăng xuất</button>}
                  </div>
                </div>
                {auth ? (
                  <div style={{ display: "grid", gap: 12 }}>
                    {renderNotionEmbed(NOTION_STUDENT_URL, "Notion bài tập học viên")}
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      <a href={PRIVATE_DRIVE_ID ? `https://drive.google.com/drive/folders/${PRIVATE_DRIVE_ID}` : "https://drive.google.com"} target="_blank" rel="noreferrer" style={btnSub}>Mở Drive học viên</a>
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
