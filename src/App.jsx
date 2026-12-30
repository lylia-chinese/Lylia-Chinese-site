import React, { useEffect, useMemo, useRef, useState } from "react";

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
  pastel: "#F7DCE9",
  pink: "#ECC1D6",
  deep: "#C6789C",
  plum: "#5A4554",
  white: "#FFFFFF",
  bg: "#FFF9FC",
  roseBg: "#FFF2F7",
  blue: "#F5DCE8",
  ink: "#5F4B5A",
  soft: "#8A7183",
  border: "#F3DCE7",
  availBg: "#FCEBF3",
  availText: "#B45382",
  bookedBg: "#F7EEF3",
  bookedText: "#9A8795",
  waitBg: "#FFF1F7",
  waitText: "#A34F78",
};

const COURSE_PASTEL_STYLES = {
  HSK1: { label: "HSK1", bg: "#FFF1F7", border: "#F4C8DC", badgeBg: "#FCE0EC", text: "#A64B75" },
  HSK2: { label: "HSK2", bg: "#FFF4F9", border: "#ECC4D7", badgeBg: "#F9DFEC", text: "#96466E" },
  HSK3: { label: "HSK3", bg: "#FDF0F8", border: "#E9C5DC", badgeBg: "#F7DDF0", text: "#8A4673" },
  HSK4: { label: "HSK4", bg: "#FFF5F4", border: "#F2CBD2", badgeBg: "#FCE4E8", text: "#9C4E62" },
  "Toán 8": { label: "Toán 8", bg: "#FFF2F7", border: "#ECC2D5", badgeBg: "#F9DFEA", text: "#8E4B6C" },
  "Toán 11": { label: "Toán 11", bg: "#FFF6F2", border: "#F2D1C6", badgeBg: "#FCE7E0", text: "#9B594B" },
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

// Từ điển Pinyin cục bộ (HSK 1-6 + từ vựng nâng cao)
const PINYIN_DICT = {
  愚蠢: "yúchǔn",
  告别: "gàobié",
  迷惑: "míhuò",
  犹豫: "yóuyù",
  徘徊: "páihuái",
  憧憬: "chōngjǐng",
  遗憾: "yíhàn",
  愧疚: "kuìjiù",
  羡慕: "xiànmù",
  嫉妒: "jídù",
  傲慢: "àomàn",
  谦虚: "qiānxū",
  勇敢: "yǒnggǎn",
  懦弱: "nuòruò",
  坚定: "jiāndìng",
  动摇: "dòngyáo",
  珍惜: "zhēnxī",
  珍惜时间: "zhēnxī shíjiān",
  荒谬: "huāngmiù",
  敏锐: "mǐnruì",
  深刻: "shēnkè",
  肤浅: "fūqiǎn",
  含蓄: "hánxù",
  坦率: "tǎnshuài",
  默契: "mòqì",
  隔阂: "géhé",
  妥协: "tuǒxié",
  执着: "zhízhuó",
  孤独: "gūdú",
  寂寞: "jìmò",
  璀璨: "cuǐcàn",
  渺小: "miǎoxiǎo",
  宏大: "hóngdà",
  启迪: "qǐdí",
  反思: "fǎnsī",
  辩证: "biànzhèng",
  你好: "nǐ hǎo",
  谢谢: "xièxie",
  不客气: "bú kèqi",
  再见: "zàijiàn",
  对不起: "duìbuqǐ",
  没关系: "méi guānxi",
  学习: "xuéxí",
  老师: "lǎoshī",
  学生: "xuéshēng",
  同学: "tóngxué",
  朋友: "péngyou",
  中国: "Zhōngguó",
  中文: "Zhōngwén",
  汉语: "Hànyǔ",
  汉字: "hànzì",
  准备: "zhǔnbèi",
  坚持: "jiānchí",
  体会: "tǐhuì",
  愚: "yú",
  蠢: "chǔn",
  告: "gào",
  别: "bié",
  迷: "mí",
  惑: "huò",
  犹: "yóu",
  豫: "yù",
  徘: "pái",
  徊: "huái",
  憧: "chōng",
  憬: "jǐng",
  遗: "yí",
  憾: "hàn",
  愧: "kuì",
  疚: "jiù",
  羡: "xiàn",
  慕: "mù",
  嫉: "jí",
  妒: "dù",
  傲: "ào",
  慢: "màn",
  谦: "qiān",
  虚: "xū",
  勇: "yǒng",
  敢: "gǎn",
  懦: "nuò",
  弱: "ruò",
  坚: "jiān",
  定: "dìng",
  珍: "zhēn",
  惜: "xī",
  你: "nǐ",
  好: "hǎo",
  我: "wǒ",
  他: "tā",
  她: "tā",
  它: "tā",
  们: "men",
  是: "shì",
  有: "yǒu",
  在: "zài",
  不: "bù",
  没: "méi",
  很: "hěn",
  去: "qù",
  来: "lái",
  吃: "chī",
  喝: "hē",
  看: "kàn",
  听: "tīng",
  说: "shuō",
  读: "dú",
  写: "xiě",
  老: "lǎo",
  师: "shī",
  生: "shēng",
  中: "zhōng",
  文: "wén",
};

function localPinyinFromHanzi(hanzi) {
  const clean = String(hanzi || "").trim();
  if (!clean) return "";
  if (PINYIN_DICT[clean]) return PINYIN_DICT[clean];
  const chars = Array.from(clean);
  const out = [];
  let i = 0;
  while (i < chars.length) {
    const pair = chars[i] + (chars[i + 1] || "");
    if (chars[i + 1] && PINYIN_DICT[pair]) {
      out.push(PINYIN_DICT[pair]);
      i += 2;
      continue;
    }
    const ch = chars[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    out.push(PINYIN_DICT[ch] || ch);
    i += 1;
  }
  return out.join(" ");
}

const pinyinCache = new Map();

async function resolvePinyin(hanzi) {
  const clean = String(hanzi || "").trim();
  if (!clean) return "";
  if (PINYIN_DICT[clean]) return PINYIN_DICT[clean];
  if (pinyinCache.has(clean)) return pinyinCache.get(clean);
  const localFallback = localPinyinFromHanzi(clean);
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 1600);
    const url = `https://api.allorigins.win/raw?url=${encodeURIComponent(
      `https://helloacm.com/api/pinyin/?hanzi=${encodeURIComponent(clean)}&tone=true`
    )}`;
    const res = await fetch(url, { signal: ctrl.signal });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json().catch(() => null);
      const result = Array.isArray(data?.result) ? data.result.join(" ").trim() : "";
      if (result) {
        pinyinCache.set(clean, result);
        return result;
      }
    }
  } catch {}
  pinyinCache.set(clean, localFallback);
  return localFallback;
}

const createBulkRow = (seed = "") => ({
  id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  hanzi: "",
  pinyin: "",
  pinyinManual: false,
  meaning: "",
  example: "",
  _seed: seed,
});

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
  { id: "deck-hsk1-b1", level: "HSK 1", unit: "Bài 1", title: "Bài 1 · Chào hỏi" },
  { id: "deck-hsk1-b2", level: "HSK 1", unit: "Bài 2", title: "Bài 2 · Giới thiệu" },
  { id: "deck-hsk2-b1", level: "HSK 2", unit: "Bài 1", title: "Bài 1 · Đời sống" },
  { id: "deck-hsk3-b1", level: "HSK 3", unit: "Bài 1", title: "Bài 1 · Kể chuyện" },
  { id: "deck-hsk4-b1", level: "HSK 4", unit: "Bài 1", title: "Bài 1 · Nâng cao" },
];

const INITIAL_FLASHCARDS = [
  { id: "fc-1", deckId: "deck-hsk1-b1", hanzi: "你好", pinyin: "nǐ hǎo", meaning: "Xin chào", level: "HSK 1", example: "你好，请问你是丽莉老师吗？", learned: false },
  { id: "fc-2", deckId: "deck-hsk1-b1", hanzi: "谢谢", pinyin: "xièxie", meaning: "Cảm ơn", level: "HSK 1", example: "谢谢你的帮助！", learned: false },
  { id: "fc-3", deckId: "deck-hsk1-b2", hanzi: "老师", pinyin: "lǎoshī", meaning: "Giáo viên", level: "HSK 1", example: "这是我的中文老师。", learned: false },
  { id: "fc-4", deckId: "deck-hsk2-b1", hanzi: "准备", pinyin: "zhǔnbèi", meaning: "Chuẩn bị", level: "HSK 2", example: "我准备明天去考试。", learned: false },
  { id: "fc-5", deckId: "deck-hsk3-b1", hanzi: "坚持", pinyin: "jiānchí", meaning: "Kiên trì", level: "HSK 3", example: "每天背单词，贵在坚持。", learned: false },
  { id: "fc-6", deckId: "deck-hsk4-b1", hanzi: "体会", pinyin: "tǐhuì", meaning: "Trải nghiệm / thấu hiểu", level: "HSK 4", example: "出国后我更能体会这句话。", learned: false },
];

const HSK_HUBS = [
  { level: "HSK 1", title: "Sơ cấp nền tảng", slideNote: "Slide thanh điệu, nét cơ bản & mẫu câu chào hỏi", exerciseNote: "Bài tập ghép Pinyin, nghe chọn hình & điền từ", examNote: "Đề luyện 15–20 phút theo format HSK 1" },
  { level: "HSK 2", title: "Giao tiếp đời sống", slideNote: "Slide phó từ chỉ mức độ, câu hỏi đuôi & mua sắm", exerciseNote: "Bài tập nối câu, đọc đoạn ngắn & chữa lỗi sai", examNote: "Đề mô phỏng HSK 2 có bấm giờ" },
  { level: "HSK 3", title: "Kể chuyện & học tập", slideNote: "Slide bổ ngữ kết quả, câu bị động nhẹ & liên từ", exerciseNote: "Bài tập sắp xếp câu, tóm tắt ý & luyện viết", examNote: "Bộ đề tổng hợp nghe – đọc – viết HSK 3" },
  { level: "HSK 4", title: "Lập luận & bứt tốc", slideNote: "Slide thành ngữ hay dùng, cấu trúc nâng cao & từ đồng nghĩa", exerciseNote: "Bài tập đọc hiểu dài, viết đoạn & phản xạ nói", examNote: "Đề thi thử chuẩn hóa HSK 4" },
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

const ALL = [...COURSES, COMBO];
const DEFAULT_SESSIONS_BY_LEVEL = { HSK1: 15, HSK2: 20, HSK3: 35, HSK4: 45 };
const TRIAL_QUOTA = 5;
const PLANNER_STORAGE_KEY = "lylia_year_planner_v1";
const TRIAL_STORAGE_KEY = "lylia_trial_waitlist_v1";
const TUITION_STORAGE_KEY = "lylia_tuition_ledger_v2";
const FLASHCARDS_STORAGE_KEY = "lylia_flashcards_v6";
const DECKS_STORAGE_KEY = "lylia_flashcard_decks_v2";
const STUDENT_SESSION_KEY = "lylia_student_session_v1";

const SUBJECT_OPTIONS = ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "Toán 8", "Toán 11"];
const HSK_LEVELS = ["HSK 1", "HSK 2", "HSK 3", "HSK 4"];

const NAV = [
  ["home", "Trang chủ"],
  ["flashcards", "Flashcard"],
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
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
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
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
  const [shiftNoticeOk, setShiftNoticeOk] = useState(true);
  const [submittingShift, setSubmittingShift] = useState(false);
  const [lastAdminShiftChange, setLastAdminShiftChange] = useState(null);
  const [syncStatus, setSyncStatus] = useState("Đang đồng bộ...");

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
  const [adminRefreshToken, setAdminRefreshToken] = useState(
    () => sessionStorage.getItem("lylia_admin_refresh") || ""
  );
  const [adminEmailLogged, setAdminEmailLogged] = useState(
    () => sessionStorage.getItem("lylia_admin_email") || ""
  );
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminEmailInput, setAdminEmailInput] = useState("");
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [adminLoginErr, setAdminLoginErr] = useState("");
  const [adminLoggingIn, setAdminLoggingIn] = useState(false);
  const [adminEditMode, setAdminEditMode] = useState(false);
  const [savingShiftId, setSavingShiftId] = useState("");
  const [avatarOk, setAvatarOk] = useState(true);
  const [notionLightTint, setNotionLightTint] = useState(true);

  const isVerifiedAdmin = Boolean(adminToken);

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

  const [allowedEmails, setAllowedEmails] = useState([]);
  const [grantEmailInput, setGrantEmailInput] = useState("");
  const [grantCourseId, setGrantCourseId] = useState("hsk1");
  const [grantDeckId, setGrantDeckId] = useState("deck-hsk1-b1");
  const [grantNotice, setGrantNotice] = useState("");
  const [studentCheckEmail, setStudentCheckEmail] = useState("");
  const [studentCheckCode, setStudentCheckCode] = useState("");
  const [studentCheckStatus, setStudentCheckStatus] = useState(null);
  const [checkingStudent, setCheckingStudent] = useState(false);

  const [fcLevelFilter, setFcLevelFilter] = useState("ALL");
  const [fcDeckFilter, setFcDeckFilter] = useState("ALL");
  const [fcIndex, setFcIndex] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);

  const [newDeckLevel, setNewDeckLevel] = useState("HSK 1");
  const [newDeckUnit, setNewDeckUnit] = useState("Bài 3");
  const [newDeckTitle, setNewDeckTitle] = useState("");

  const [fcMode, setFcMode] = useState("bulk");
  const [fcTargetDeckId, setFcTargetDeckId] = useState("deck-hsk1-b1");
  const [fcHanzi, setFcHanzi] = useState("");
  const [fcPinyin, setFcPinyin] = useState("");
  const [fcPinyinManual, setFcPinyinManual] = useState(false);
  const [fcMeaning, setFcMeaning] = useState("");
  const [fcExample, setFcExample] = useState("");
  const [bulkRows, setBulkRows] = useState(() => [
    createBulkRow(),
    createBulkRow(),
    createBulkRow(),
    createBulkRow(),
    createBulkRow(),
  ]);
  const [fcNotice, setFcNotice] = useState("");
  const pinyinDebounceRef = useRef({});

  const nowDate = useMemo(() => new Date(), []);
  const [plannerYear, setPlannerYear] = useState(() => nowDate.getFullYear());
  const [plannerWeek, setPlannerWeek] = useState(() =>
    Math.min(52, Math.max(1, getISOWeekNumber(nowDate)))
  );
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
  const [msgOk, setMsgOk] = useState(false);
  const [busy, setBusy] = useState(false);

  const [auth, setAuth] = useState(() => {
    try {
      const raw = sessionStorage.getItem(STUDENT_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed?.verified || !parsed?.courseId) return null;
      return { ...parsed, course: ALL.find((c) => c.id === parsed.courseId) || COURSES[0] };
    } catch {
      return null;
    }
  });
  const [loginEmail, setLoginEmail] = useState("");
  const [loginCode, setLoginCode] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);

  const adminHeaders = () => ({
    "Content-Type": "application/json",
    ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
  });

  useEffect(() => {
    try {
      localStorage.setItem(PLANNER_STORAGE_KEY, JSON.stringify(plannerNotes));
    } catch {}
  }, [plannerNotes]);
  useEffect(() => {
    try {
      localStorage.setItem(TRIAL_STORAGE_KEY, JSON.stringify(trialWaitlist));
    } catch {}
  }, [trialWaitlist]);
  useEffect(() => {
    try {
      localStorage.setItem(TUITION_STORAGE_KEY, JSON.stringify(tuitionRecords));
    } catch {}
  }, [tuitionRecords]);
  useEffect(() => {
    try {
      localStorage.setItem(DECKS_STORAGE_KEY, JSON.stringify(decks));
    } catch {}
  }, [decks]);
  useEffect(() => {
    try {
      localStorage.setItem(FLASHCARDS_STORAGE_KEY, JSON.stringify(flashcards));
    } catch {}
  }, [flashcards]);

  useEffect(() => {
    const onHash = () => setNav(readHash());
    const onResize = () => {
      const mob = window.innerWidth < 768;
      setIsMobile(mob);
      if (!mob) setMobileMenuOpen(false);
    };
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
        const [shiftsRes, waitRes] = await Promise.allSettled([
          fetch(`${ADMIN_API_URL}/shifts`, { cache: "no-store" }),
          fetch(`${ADMIN_API_URL}/waitlist`, { cache: "no-store" }),
        ]);

        let syncedAny = false;
        if (shiftsRes.status === "fulfilled" && shiftsRes.value.ok) {
          const payload = await shiftsRes.value.json().catch(() => null);
          const rows = Array.isArray(payload) ? payload : payload?.shifts;
          if (!cancelled && Array.isArray(rows) && rows.length > 0) {
            syncedAny = true;
            setScheduleByDay((prev) => {
              const next = { ...prev };
              for (const row of rows) {
                const d = Number(row.day_of_week);
                if (!next[d]) continue;
                const normStart = String(row.start_time || "").slice(0, 5);
                next[d] = next[d].map((s) =>
                  s.id === row.id || (s.name === row.shift_name && s.start === normStart)
                    ? {
                        ...s,
                        id: row.id || s.id,
                        status: row.status === "available" ? "available" : "booked",
                        hasDayOverride: true,
                      }
                    : s
                );
              }
              return next;
            });
          }
        }
        if (waitRes.status === "fulfilled" && waitRes.value.ok) {
          const data = await waitRes.value.json().catch(() => null);
          if (!cancelled && Array.isArray(data?.waitlist)) {
            setWaitlist(data.waitlist);
            syncedAny = true;
          }
        }
        if (!cancelled) {
          setSyncStatus(syncedAny ? "Đã đồng bộ máy chủ" : "Chế độ cục bộ (chưa có API)");
        }
      } catch {
        if (!cancelled) setSyncStatus("Chế độ cục bộ (chưa có API)");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isVerifiedAdmin || !adminToken) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${ADMIN_API_URL}/admin/student-access`, {
          headers: { Authorization: `Bearer ${adminToken}` },
          cache: "no-store",
        });
        if (res.status === 401 || res.status === 403) {
          if (!cancelled) handleAdminLogout();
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

  function handleAdminLogout() {
    sessionStorage.removeItem("lylia_admin_token");
    sessionStorage.removeItem("lylia_admin_refresh");
    sessionStorage.removeItem("lylia_admin_email");
    setAdminToken("");
    setAdminRefreshToken("");
    setAdminEmailLogged("");
    setAdminEditMode(false);
    setLastAdminShiftChange(null);
    setEditingCellKey("");
    setAllowedEmails([]);
    if (route === "admin-planner" || route === "admin-tuition") go("home");
  }

  const go = (r, p = "") => {
    window.location.hash = p ? `#/${r}/${p}` : `#/${r}`;
    setNav({ route: r, param: p });
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToHomePricing = () => {
    if (route !== "home") {
      go("home");
      setTimeout(() => document.getElementById("home-pricing")?.scrollIntoView({ behavior: "smooth" }), 60);
    } else {
      document.getElementById("home-pricing")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const dayShifts = scheduleByDay[activeDay] || [];
  const hasAnyDayOverride = dayShifts.some((s) => s.hasDayOverride);
  const active = useMemo(() => ALL.find((x) => x.id === selectedId) || COURSES[0], [selectedId]);
  const detail = useMemo(() => COURSES.find((x) => x.id === param) || COURSES[0], [param]);
  const fee = mode === "one" ? active.oneFee : active.groupFee;

  const decksInLevel = useMemo(
    () => (fcLevelFilter === "ALL" ? decks : decks.filter((d) => d.level === fcLevelFilter)),
    [decks, fcLevelFilter]
  );
  const filteredFlashcards = useMemo(() => {
    if (fcDeckFilter !== "ALL") return flashcards.filter((f) => f.deckId === fcDeckFilter);
    if (fcLevelFilter !== "ALL") return flashcards.filter((f) => f.level === fcLevelFilter);
    return flashcards;
  }, [flashcards, fcDeckFilter, fcLevelFilter]);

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

  function handleHanziChange(val) {
    setFcHanzi(val);
    if (fcPinyinManual) return;
    setFcPinyin(localPinyinFromHanzi(val));
    clearTimeout(pinyinDebounceRef.current.single);
    pinyinDebounceRef.current.single = setTimeout(async () => {
      const py = await resolvePinyin(val);
      if (py) setFcPinyin(py);
    }, 280);
  }

  async function handleAutoFillPinyin() {
    setFcPinyinManual(false);
    const py = await resolvePinyin(fcHanzi);
    setFcPinyin(py);
    setFcNotice("Đã tự động điền Pinyin từ chữ Hán.");
  }

  function updateBulkRow(id, patch) {
    setBulkRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const next = { ...row, ...patch };
        if (Object.prototype.hasOwnProperty.call(patch, "hanzi") && !next.pinyinManual) {
          next.pinyin = localPinyinFromHanzi(patch.hanzi);
          clearTimeout(pinyinDebounceRef.current[id]);
          pinyinDebounceRef.current[id] = setTimeout(async () => {
            const py = await resolvePinyin(patch.hanzi);
            if (!py) return;
            setBulkRows((curr) =>
              curr.map((r) => (r.id === id && !r.pinyinManual ? { ...r, pinyin: py } : r))
            );
          }, 280);
        }
        return next;
      })
    );
  }

  function addBulkRows(count = 1) {
    setBulkRows((prev) => [
      ...prev,
      ...Array.from({ length: count }, (_, i) => createBulkRow(`${prev.length + i}`)),
    ]);
  }

  function removeBulkRow(id) {
    setBulkRows((prev) => (prev.length <= 1 ? prev : prev.filter((r) => r.id !== id)));
  }

  async function autoFillAllBulkPinyin() {
    const snapshots = bulkRows.map((r) => ({ id: r.id, hanzi: r.hanzi, manual: r.pinyinManual }));
    const resolved = await Promise.all(
      snapshots.map(async (s) => ({ id: s.id, py: s.hanzi.trim() ? await resolvePinyin(s.hanzi) : "" }))
    );
    const pyMap = Object.fromEntries(resolved.map((x) => [x.id, x.py]));
    setBulkRows((prev) =>
      prev.map((row) => ({
        ...row,
        pinyinManual: false,
        pinyin: pyMap[row.id] ?? localPinyinFromHanzi(row.hanzi),
      }))
    );
    setFcNotice("Đã tự động điền lại Pinyin cho tất cả các hàng.");
  }

  function handleBulkGridSubmit(e) {
    e.preventDefault();
    const targetDeck = decks.find((d) => d.id === fcTargetDeckId) || decks[0];
    const validRows = bulkRows.filter((r) => r.hanzi.trim() && r.meaning.trim());
    if (validRows.length === 0) {
      setFcNotice("Bạn hãy nhập ít nhất 1 hàng có Chữ Hán và Nghĩa tiếng Việt.");
      return;
    }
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
    setFlashcards((prev) => [...items, ...prev]);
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
    setDecks((prev) => [newDeck, ...prev]);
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
    setFlashcards((prev) => [item, ...prev]);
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

  async function handleGrantEmailAccess(e) {
    e.preventDefault();
    if (!isVerifiedAdmin) {
      setShowAdminLogin(true);
      return;
    }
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
      if (!res.ok) {
        setGrantNotice("Không thể thu hồi quyền trên máy chủ.");
        return;
      }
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
    setTuitionRecords((prev) => [record, ...prev]);
    await persistTuitionRecord(record);
    setNewStudentName("");
    setNewStudentPhone("");
    setNewStudentNote("");
    setTuitionNotice(`Đã thêm học viên ${record.studentName}.`);
  }

  async function handleRecordInstallment(id, actionType) {
    if (!isVerifiedAdmin) return;
    let updatedItem = null;
    setTuitionRecords((prev) =>
      prev.map((r) => {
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
      })
    );
    if (updatedItem) await persistTuitionRecord(updatedItem);
  }

  async function handleBumpSession(id) {
    if (!isVerifiedAdmin) return;
    let updatedItem = null;
    setTuitionRecords((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        updatedItem = {
          ...r,
          sessionsDone:
            r.planType === "monthly"
              ? Number(r.sessionsDone || 0) + 1
              : Math.min(Number(r.sessionsTotal || 99), Number(r.sessionsDone || 0) + 1),
        };
        return updatedItem;
      })
    );
    if (updatedItem) await persistTuitionRecord(updatedItem);
  }

  async function handleDeleteTuitionRecord(id) {
    if (!isVerifiedAdmin) return;
    setTuitionRecords((prev) => prev.filter((r) => r.id !== id));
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
      if (!targetUrl) {
        setMsg(
          "Hệ thống chưa kết nối máy chủ lưu đăng ký. Vui lòng nhắn Zalo để Lylia giữ chỗ trực tiếp."
        );
        return;
      }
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
      const confirmedCode = data?.orderCode || orderCode;
      setMsgOk(true);
      setMsg(`Đăng ký đã được ghi nhận (mã ${confirmedCode}). Lylia sẽ liên hệ xác nhận lịch học.`);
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

  const renderNotionEmbed = (url, title) => (
    <div style={{ display: "grid", gap: 10 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <span style={{ fontSize: 12, color: P.soft }}>
          {notionLightTint
            ? "Đang áp lớp lọc trắng hồng để khử nền đen của Notion."
            : "Đang hiển thị nguyên bản Notion."}
        </span>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            onClick={() => setNotionLightTint((v) => !v)}
            style={{ ...btnSub, padding: "6px 12px", fontSize: 12 }}
          >
            {notionLightTint ? "Xem màu gốc Notion" : "Ép tone trắng hồng"}
          </button>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            style={{ ...btnMain, padding: "6px 12px", fontSize: 12 }}
          >
            Mở tab mới
          </a>
        </div>
      </div>
      <div
        style={{
          position: "relative",
          borderRadius: 18,
          overflow: "hidden",
          border: `1.5px solid ${P.pink}`,
          background: P.roseBg,
        }}
      >
        <iframe
          src={url}
          title={title}
          width="100%"
          height={isMobile ? 460 : 600}
          frameBorder="0"
          allowFullScreen
          style={{
            display: "block",
            border: 0,
            filter: notionLightTint
              ? "invert(0.93) hue-rotate(195deg) saturate(1.18) brightness(1.07)"
              : "none",
          }}
        />
        {notionLightTint && (
          <div
            style={{
              pointerEvents: "none",
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(255,240,247,0.22) 0%, rgba(255,247,251,0.08) 100%)",
              mixBlendMode: "multiply",
            }}
          />
        )}
      </div>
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
        <span
          style={{
            padding: "5px 12px",
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 600,
            background: isAvail ? P.availBg : P.bookedBg,
            color: isAvail ? P.availText : P.bookedText,
          }}
        >
          {isAvail ? "✓ Còn trống" : "🔒 Đã kín lịch"}
        </span>
        {queue.length > 0 && (
          <span
            style={{
              padding: "5px 10px",
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 600,
              background: P.waitBg,
              color: P.waitText,
            }}
          >
            👥 Chờ {queue.length}/3
          </span>
        )}
        {tQueue.length > 0 && (
          <span
            style={{
              padding: "5px 10px",
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 600,
              background: "#FFEAF2",
              color: P.deep,
            }}
          >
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
              style={{
                padding: "5px 10px",
                borderRadius: 10,
                border: `1px solid ${P.pink}`,
                background: isAvail ? P.pastel : P.white,
                color: P.availText,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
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
              style={{
                padding: "5px 10px",
                borderRadius: 10,
                border: `1px solid ${P.border}`,
                background: !isAvail ? P.bookedBg : P.white,
                color: P.bookedText,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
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
        style={{
          marginTop: 14,
          padding: 16,
          borderRadius: 16,
          background: P.white,
          border: `1px solid ${P.pink}`,
          display: "grid",
          gap: 10,
        }}
      >
        <div style={{ fontWeight: 700, color: P.plum, fontSize: 14 }}>
          Đăng nhập quản trị viên (Supabase Auth)
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 10 }}>
          <input
            type="email"
            required
            placeholder="Email admin"
            value={adminEmailInput}
            onChange={(e) => setAdminEmailInput(e.target.value)}
            style={inp}
          />
          <input
            type="password"
            required
            placeholder="Mật khẩu"
            value={adminPasswordInput}
            onChange={(e) => setAdminPasswordInput(e.target.value)}
            style={inp}
          />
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
      <section
        style={{
          ...card,
          background: `linear-gradient(180deg, ${P.white} 0%, ${P.roseBg} 100%)`,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 1.1,
                color: P.deep,
                background: P.pastel,
                padding: "4px 10px",
                borderRadius: 999,
              }}
            >
              LYLIA CHINESE · {syncStatus}
            </span>
            <h2
              style={{
                margin: "10px 0 4px",
                fontFamily: '"Playfair Display", serif',
                fontSize: 26,
                color: P.plum,
              }}
            >
              LỊCH HỌC & GHÉP NHÓM LINH HOẠT
            </h2>
            <p style={{ margin: 0, color: P.soft, fontSize: 14 }}>
              Bấm vào ca học để ghép nhóm hoặc vào danh sách chờ học thử (đủ 5 người mở 1 buổi).
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {isVerifiedAdmin ? (
              <>
                <span style={{ fontSize: 12, color: P.availText, fontWeight: 600 }}>
                  Admin: {adminEmailLogged}
                </span>
                <button type="button" onClick={() => go("admin-tuition")} style={btnMain}>
                  Học phí
                </button>
                <button type="button" onClick={() => go("admin-planner")} style={btnSub}>
                  Sổ lịch Admin
                </button>
                <button
                  type="button"
                  onClick={() => setAdminEditMode((v) => !v)}
                  style={btnSub}
                >
                  {adminEditMode ? "Xong chỉnh sửa" : "Chỉnh sửa lịch học"}
                </button>
                <button
                  type="button"
                  onClick={handleAdminLogout}
                  style={{ ...btnSub, fontSize: 12 }}
                >
                  Thoát admin
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setShowAdminLogin((v) => !v)}
                style={{ ...btnSub, fontSize: 12 }}
              >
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
          <div
            style={{
              background: P.roseBg,
              border: `1px solid ${P.pink}`,
              borderRadius: 14,
              padding: "10px 14px",
              fontSize: 13,
              marginBottom: 14,
              color: P.plum,
            }}
          >
            Đang hiển thị khung giờ trống chung; bạn vẫn có thể bấm vào từng ca để ghép nhóm hoặc chờ
            học thử.
          </div>
        )}
        {!isMobile ? (
          <div
            style={{
              overflowX: "auto",
              borderRadius: 16,
              border: `1px solid ${P.border}`,
              background: P.white,
            }}
          >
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
                    style={{
                      borderTop: `1px solid ${P.border}`,
                      cursor: "pointer",
                      background: selectedShift?.id === s.id ? P.roseBg : P.white,
                    }}
                  >
                    <td style={{ padding: "13px 16px", fontWeight: 600, color: P.plum }}>{s.name}</td>
                    <td style={{ padding: "13px 16px", color: P.soft }}>
                      {s.start} – {s.end}
                    </td>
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
                style={{
                  padding: 14,
                  borderRadius: 16,
                  border: `1px solid ${selectedShift?.id === s.id ? P.deep : P.border}`,
                  background: selectedShift?.id === s.id ? P.roseBg : P.white,
                  display: "grid",
                  gap: 8,
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>{s.name}</strong>
                  <span style={{ fontSize: 13, color: P.soft }}>
                    {s.start}–{s.end}
                  </span>
                </div>
                {renderShiftPoolBadge(s)}
              </div>
            ))}
          </div>
        )}
        {selectedShift && (
          <div
            style={{
              marginTop: 18,
              padding: 18,
              borderRadius: 18,
              background: P.white,
              border: `1px solid ${P.pink}`,
              display: "grid",
              gap: 12,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 8,
                flexWrap: "wrap",
              }}
            >
              <strong>
                {DAYS.find((d) => d.id === selectedShift.dayOfWeek)?.label} · {selectedShift.name} (
                {selectedShift.start}–{selectedShift.end})
              </strong>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => setShiftClassType("group")}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 999,
                    border: `1px solid ${P.pink}`,
                    background: shiftClassType === "group" ? P.pastel : P.white,
                    fontSize: 12,
                    cursor: "pointer",
                  }}
                >
                  Ghép nhóm ({pickedQueue.length})
                </button>
                <button
                  type="button"
                  onClick={() => setShiftClassType("trial")}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 999,
                    border: `1px solid ${P.pink}`,
                    background: shiftClassType === "trial" ? P.roseBg : P.white,
                    fontSize: 12,
                    cursor: "pointer",
                  }}
                >
                  Chờ học thử ({pickedTrialQueue.length}/{TRIAL_QUOTA})
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedShift(null)}
                  style={{ background: "none", border: "none", color: P.soft, cursor: "pointer" }}
                >
                  Đóng
                </button>
              </div>
            </div>
            {shiftClassType === "trial" && isVerifiedAdmin && pickedTrialQueue.length > 0 && (
              <button
                type="button"
                onClick={() => handleMarkTrialScheduled(selectedShift.id)}
                style={{ ...btnMain, width: "fit-content", fontSize: 12 }}
              >
                Đã mở buổi học thử (reset)
              </button>
            )}
            <form onSubmit={handleSubmitShiftRequest} style={{ display: "grid", gap: 10 }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))",
                  gap: 10,
                }}
              >
                <select
                  value={shiftCourse}
                  onChange={(e) => setShiftCourse(e.target.value)}
                  style={inp}
                >
                  <option value="HSK1">HSK1</option>
                  <option value="HSK2">HSK2</option>
                  <option value="HSK3">HSK3</option>
                  <option value="HSK4">HSK4</option>
                </select>
                <select
                  value={shiftFormat}
                  onChange={(e) => setShiftFormat(e.target.value)}
                  style={inp}
                >
                  <option value="Online">Online</option>
                  <option value="Trực tiếp">Trực tiếp</option>
                </select>
                <div style={{ ...inp, background: P.roseBg, color: P.soft }}>
                  Mặc định: {fixedSessions} buổi
                </div>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
                  gap: 10,
                }}
              >
                <input
                  required
                  placeholder="Họ và tên"
                  value={shiftName}
                  onChange={(e) => setShiftName(e.target.value)}
                  style={inp}
                />
                <input
                  required
                  type="tel"
                  placeholder="Số điện thoại / Zalo"
                  value={shiftPhone}
                  onChange={(e) => setShiftPhone(e.target.value)}
                  style={inp}
                />
              </div>
              <input
                placeholder="Ghi chú"
                value={shiftNote}
                onChange={(e) => setShiftNote(e.target.value)}
                style={inp}
              />
              <button type="submit" disabled={submittingShift} style={btnMain}>
                {submittingShift
                  ? "Đang gửi..."
                  : shiftClassType === "trial"
                  ? "Vào danh sách chờ học thử"
                  : "Gửi yêu cầu"}
              </button>
            </form>
          </div>
        )}
        {(shiftNotice || (isVerifiedAdmin && lastAdminShiftChange)) && (
          <div
            style={{
              marginTop: 12,
              padding: 12,
              borderRadius: 12,
              background: shiftNoticeOk ? P.pastel : "#FFE8EE",
              color: shiftNoticeOk ? P.plum : "#9B2C4B",
              fontWeight: 600,
              fontSize: 14,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <span>{shiftNotice}</span>
            {isVerifiedAdmin && lastAdminShiftChange && (
              <button
                type="button"
                onClick={handleUndoAdminShiftChange}
                style={{ ...btnSub, padding: "6px 12px", fontSize: 12 }}
              >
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
          <h1 style={{ margin: 0, fontFamily: '"Playfair Display", serif', color: P.plum }}>
            Sổ lịch theo dõi (Chỉ Admin)
          </h1>
          <form onSubmit={handleAdminLogin} style={{ display: "grid", gap: 10 }}>
            <input
              type="email"
              required
              placeholder="Email admin"
              value={adminEmailInput}
              onChange={(e) => setAdminEmailInput(e.target.value)}
              style={inp}
            />
            <input
              type="password"
              required
              placeholder="Mật khẩu"
              value={adminPasswordInput}
              onChange={(e) => setAdminPasswordInput(e.target.value)}
              style={inp}
            />
            <button type="submit" disabled={adminLoggingIn} style={btnMain}>
              Đăng nhập admin
            </button>
          </form>
          {adminLoginErr && <div style={{ color: "#A62626", fontSize: 13 }}>{adminLoginErr}</div>}
        </section>
      );
    }
    const activeEditMeta = (() => {
      if (!editingCellKey) return null;
      for (const d of DAYS)
        for (const s of BASE_SHIFTS)
          if (makePlannerKey(plannerYear, plannerWeek, d.id, s.id) === editingCellKey)
            return { day: d, shift: s };
      return null;
    })();
    return (
      <section
        style={{
          ...card,
          background: `linear-gradient(180deg, ${P.white} 0%, ${P.roseBg} 100%)`,
          display: "grid",
          gap: 16,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 1,
                color: P.deep,
                background: P.pastel,
                padding: "4px 10px",
                borderRadius: 999,
              }}
            >
              SỔ LỊCH 52 TUẦN
            </span>
            <h1
              style={{
                margin: "8px 0 2px",
                fontFamily: '"Playfair Display", serif',
                fontSize: 26,
                color: P.plum,
              }}
            >
              Bảng lịch học viên theo tuần
            </h1>
            <p style={{ margin: 0, color: P.soft, fontSize: 13 }}>
              Tuần {plannerWeek}/52 · {plannerYear} ({weekDates[0]?.labelDate} –{" "}
              {weekDates[6]?.labelDate})
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <button type="button" onClick={() => go("admin-tuition")} style={btnSub}>
              Sang trang Học phí
            </button>
            <button type="button" onClick={() => shiftPlannerWeek(-1)} style={btnSub}>
              ← Tuần trước
            </button>
            <select
              value={plannerWeek}
              onChange={(e) => {
                setPlannerWeek(Number(e.target.value));
                setEditingCellKey("");
              }}
              style={{ ...inp, width: "auto", padding: "9px 12px", fontWeight: 600 }}
            >
              {Array.from({ length: 52 }, (_, i) => i + 1).map((w) => (
                <option key={w} value={w}>
                  Tuần {w}
                </option>
              ))}
            </select>
            <button type="button" onClick={() => shiftPlannerWeek(1)} style={btnMain}>
              Lật tuần sau →
            </button>
          </div>
        </div>
        <div
          style={{
            overflowX: "auto",
            borderRadius: 18,
            border: `1px solid ${P.pink}`,
            background: P.white,
          }}
        >
          <table style={{ width: "100%", minWidth: 860, borderCollapse: "collapse", fontSize: 12.5 }}>
            <thead>
              <tr style={{ background: P.pastel }}>
                <th
                  style={{
                    padding: 12,
                    textAlign: "left",
                    position: "sticky",
                    left: 0,
                    background: P.pastel,
                    zIndex: 2,
                    borderRight: `1px solid ${P.pink}`,
                    width: 135,
                  }}
                >
                  Ca / Giờ
                </th>
                {weekDates.map((d) => (
                  <th
                    key={d.id}
                    style={{
                      padding: 10,
                      textAlign: "left",
                      borderRight: `1px solid ${P.border}`,
                      minWidth: 112,
                    }}
                  >
                    <div style={{ fontWeight: 700, color: P.plum }}>{d.label}</div>
                    <div style={{ fontSize: 11, color: P.soft, fontWeight: 500 }}>{d.labelDate}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BASE_SHIFTS.map((baseShift) => (
                <tr key={baseShift.id} style={{ borderTop: `1px solid ${P.border}` }}>
                  <td
                    style={{
                      padding: "10px 12px",
                      position: "sticky",
                      left: 0,
                      background: P.roseBg,
                      zIndex: 1,
                      borderRight: `1px solid ${P.pink}`,
                      verticalAlign: "top",
                    }}
                  >
                    <div style={{ fontWeight: 700, color: P.plum }}>{baseShift.name}</div>
                    <div style={{ fontSize: 11, color: P.soft }}>
                      {baseShift.start}–{baseShift.end}
                    </div>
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
                          verticalAlign: "top",
                          cursor: "pointer",
                          background: isSelected ? P.pastel : hasContent ? pastel.bg : P.white,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 4,
                            marginBottom: 4,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 10.5,
                              fontWeight: 700,
                              padding: "2px 6px",
                              borderRadius: 999,
                              background: pastel.badgeBg,
                              color: pastel.text,
                            }}
                          >
                            {levelKey}
                          </span>
                          <span style={{ fontSize: 10, color: P.soft }}>{entry.status || "Trống"}</span>
                        </div>
                        <div
                          style={{
                            fontWeight: 600,
                            color: hasContent ? P.plum : "#B8A3B2",
                            lineHeight: 1.35,
                            minHeight: 28,
                          }}
                        >
                          {entry.students || "+ Ghi học viên"}
                        </div>
                        {entry.memo && (
                          <div style={{ fontSize: 11, color: P.soft, marginTop: 3 }}>{entry.memo}</div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {activeEditMeta && (
          <div
            style={{
              padding: 18,
              borderRadius: 18,
              background: P.white,
              border: `1px solid ${P.deep}`,
              display: "grid",
              gap: 10,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong>
                Sửa ô: Tuần {plannerWeek}/{plannerYear} · {activeEditMeta.day.label} ·{" "}
                {activeEditMeta.shift.name}
              </strong>
              <button
                type="button"
                onClick={() => setEditingCellKey("")}
                style={{ background: "none", border: "none", color: P.soft, cursor: "pointer" }}
              >
                Đóng
              </button>
            </div>
            <input
              placeholder="Ai học buổi này?"
              value={draftStudents}
              onChange={(e) => setDraftStudents(e.target.value)}
              style={inp}
            />
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))",
                gap: 8,
              }}
            >
              <select
                value={draftLevel}
                onChange={(e) => setDraftLevel(e.target.value)}
                style={inp}
              >
                <option value="HSK1">HSK1</option>
                <option value="HSK2">HSK2</option>
                <option value="HSK3">HSK3</option>
                <option value="HSK4">HSK4</option>
                <option value="Toán 8">Toán 8</option>
                <option value="Toán 11">Toán 11</option>
              </select>
              <select
                value={draftStatus}
                onChange={(e) => setDraftStatus(e.target.value)}
                style={inp}
              >
                <option value="Đang học">Đang học</option>
                <option value="Đủ 5 người chờ thử">Đủ 5 người chờ thử</option>
                <option value="Trống ca">Trống ca</option>
              </select>
            </div>
            <input
              placeholder="Ghi chú bài học / học phí"
              value={draftMemo}
              onChange={(e) => setDraftMemo(e.target.value)}
              style={inp}
            />
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                onClick={() => savePlannerCell(activeEditMeta.day.id, activeEditMeta.shift)}
                style={btnMain}
              >
                Lưu ô
              </button>
              <button
                type="button"
                onClick={() => {
                  const key = makePlannerKey(
                    plannerYear,
                    plannerWeek,
                    activeEditMeta.day.id,
                    activeEditMeta.shift.id
                  );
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
        {plannerSavedNotice && (
          <div style={{ padding: 12, borderRadius: 12, background: P.pastel, fontWeight: 600, fontSize: 13 }}>
            {plannerSavedNotice}
          </div>
        )}
      </section>
    );
  };

  const renderAdminTuitionPage = () => {
    if (!isVerifiedAdmin) {
      return (
        <section style={{ ...card, maxWidth: 520, margin: "0 auto", display: "grid", gap: 12 }}>
          <h1 style={{ margin: 0, fontFamily: '"Playfair Display", serif', color: P.plum }}>
            Sổ theo dõi học phí (Chỉ Admin)
          </h1>
          <form onSubmit={handleAdminLogin} style={{ display: "grid", gap: 10 }}>
            <input
              type="email"
              required
              placeholder="Email admin"
              value={adminEmailInput}
              onChange={(e) => setAdminEmailInput(e.target.value)}
              style={inp}
            />
            <input
              type="password"
              required
              placeholder="Mật khẩu"
              value={adminPasswordInput}
              onChange={(e) => setAdminPasswordInput(e.target.value)}
              style={inp}
            />
            <button type="submit" disabled={adminLoggingIn} style={btnMain}>
              Đăng nhập admin
            </button>
          </form>
          {adminLoginErr && <div style={{ color: "#A62626", fontSize: 13 }}>{adminLoginErr}</div>}
        </section>
      );
    }
    const isMonthlyForm = newStudentPlan === "monthly";
    return (
      <section
        style={{
          ...card,
          background: `linear-gradient(180deg, ${P.white} 0%, ${P.roseBg} 100%)`,
          display: "grid",
          gap: 18,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 1,
                color: P.deep,
                background: P.pastel,
                padding: "4px 10px",
                borderRadius: 999,
              }}
            >
              CHỈ ADMIN
            </span>
            <h1
              style={{
                margin: "8px 0 4px",
                fontFamily: '"Playfair Display", serif',
                fontSize: 28,
                color: P.plum,
              }}
            >
              Tổng hợp tình trạng nộp học phí
            </h1>
          </div>
          <button type="button" onClick={() => go("admin-planner")} style={btnSub}>
            Mở sổ lịch 52 tuần
          </button>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))",
            gap: 12,
          }}
        >
          <div style={{ padding: 14, borderRadius: 16, background: P.white, border: `1px solid ${P.border}` }}>
            <div style={{ fontSize: 11, color: P.soft, fontWeight: 700 }}>ĐÃ THU</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: P.availText, marginTop: 4 }}>
              {vnd(tuitionSummary.totalPaid)}
            </div>
          </div>
          <div style={{ padding: 14, borderRadius: 16, background: P.white, border: `1px solid ${P.border}` }}>
            <div style={{ fontSize: 11, color: P.soft, fontWeight: 700 }}>CÒN PHẢI THU</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: P.deep, marginTop: 4 }}>
              {vnd(tuitionSummary.totalRemaining)}
            </div>
          </div>
          <div style={{ padding: 14, borderRadius: 16, background: P.white, border: `1px solid ${P.border}` }}>
            <div style={{ fontSize: 11, color: P.soft, fontWeight: 700 }}>HV CHƯA ĐỦ</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: P.plum, marginTop: 4 }}>
              {tuitionSummary.unpaidCount} HV
            </div>
          </div>
          <div style={{ padding: 14, borderRadius: 16, background: P.pastel, border: `1px solid ${P.pink}` }}>
            <div style={{ fontSize: 11, color: P.plum, fontWeight: 700 }}>CẢNH BÁO ĐỢT 2</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: P.plum, marginTop: 4 }}>
              {tuitionSummary.phase2Alerts} HV
            </div>
          </div>
        </div>
        <form
          onSubmit={handleAddTuitionRecord}
          style={{
            padding: 16,
            borderRadius: 18,
            background: P.white,
            border: `1px solid ${P.pink}`,
            display: "grid",
            gap: 10,
          }}
        >
          <strong style={{ fontSize: 14, color: P.plum }}>+ Thêm học viên vào sổ học phí</strong>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 10 }}>
            <input
              required
              placeholder="Họ tên học viên"
              value={newStudentName}
              onChange={(e) => setNewStudentName(e.target.value)}
              style={inp}
            />
            <input
              placeholder="SĐT / Zalo"
              value={newStudentPhone}
              onChange={(e) => setNewStudentPhone(e.target.value)}
              style={inp}
            />
            <select
              value={newStudentSubject}
              onChange={(e) => setNewStudentSubject(e.target.value)}
              style={inp}
            >
              {SUBJECT_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={newStudentPlan}
              onChange={(e) => setNewStudentPlan(e.target.value)}
              style={inp}
            >
              <option value="two_installments">Chia 2 đợt (50% - 50%)</option>
              <option value="lump_sum">Đóng 1 cục (100%)</option>
              <option value="monthly">Theo tháng / tính từng buổi</option>
            </select>
          </div>
          {isMonthlyForm ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 10 }}>
              <input
                type="number"
                min="1"
                max="7"
                required
                placeholder="Số buổi/tuần"
                value={newStudentSessionsPerWeek}
                onChange={(e) => setNewStudentSessionsPerWeek(e.target.value)}
                style={inp}
              />
              <div style={{ ...inp, background: P.roseBg, color: P.soft }}>
                Suy ra: <b>{Math.max(1, Number(newStudentSessionsPerWeek || 0)) * 4} buổi/tháng</b>
              </div>
              <input
                type="number"
                min="0"
                step="10000"
                required
                placeholder="Đơn giá/buổi"
                value={newStudentFeePerSession}
                onChange={(e) => setNewStudentFeePerSession(e.target.value)}
                style={inp}
              />
              <div style={{ ...inp, background: P.roseBg, color: P.availText }}>
                Dự tính:{" "}
                <b>
                  {vnd(
                    Math.max(1, Number(newStudentSessionsPerWeek || 0)) *
                      4 *
                      Math.max(0, Number(newStudentFeePerSession || 0))
                  )}
                </b>
              </div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 10 }}>
              <input
                type="number"
                min="0"
                step="10000"
                required
                placeholder="Tổng học phí"
                value={newStudentTotalFee}
                onChange={(e) => setNewStudentTotalFee(e.target.value)}
                style={inp}
              />
              <input
                type="number"
                min="0"
                step="10000"
                required
                placeholder="Đã đóng"
                value={newStudentPaidFee}
                onChange={(e) => setNewStudentPaidFee(e.target.value)}
                style={inp}
              />
              <input
                type="number"
                min="1"
                required
                placeholder="Tổng số buổi"
                value={newStudentSessionsTotal}
                onChange={(e) => setNewStudentSessionsTotal(e.target.value)}
                style={inp}
              />
              <input
                placeholder="Đợt hiện tại"
                value={newStudentCycleLabel}
                onChange={(e) => setNewStudentCycleLabel(e.target.value)}
                style={inp}
              />
            </div>
          )}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input
              placeholder="Ghi chú"
              value={newStudentNote}
              onChange={(e) => setNewStudentNote(e.target.value)}
              style={{ ...inp, flex: 1, minWidth: 220 }}
            />
            <button type="submit" style={btnMain}>
              Lưu học viên
            </button>
          </div>
        </form>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input
            placeholder="Tìm tên, SĐT..."
            value={tuitionSearch}
            onChange={(e) => setTuitionSearch(e.target.value)}
            style={{ ...inp, width: 220 }}
          />
          <select
            value={tuitionSubjectFilter}
            onChange={(e) => setTuitionSubjectFilter(e.target.value)}
            style={{ ...inp, width: "auto" }}
          >
            <option value="ALL">Tất cả môn</option>
            {SUBJECT_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={tuitionStatusFilter}
            onChange={(e) => setTuitionStatusFilter(e.target.value)}
            style={{ ...inp, width: "auto" }}
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="DUE">Chưa đủ</option>
            <option value="PHASE2_ALERT">Chạm buổi 15</option>
            <option value="PAID">Đã thanh toán</option>
          </select>
        </div>
        <div
          style={{
            overflowX: "auto",
            borderRadius: 18,
            border: `1px solid ${P.border}`,
            background: P.white,
          }}
        >
          <table style={{ width: "100%", minWidth: 920, borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: P.pastel, textAlign: "left" }}>
                <th style={{ padding: 12 }}>Học viên</th>
                <th style={{ padding: 12 }}>Môn</th>
                <th style={{ padding: 12 }}>Hình thức</th>
                <th style={{ padding: 12 }}>Buổi</th>
                <th style={{ padding: 12 }}>Tiền</th>
                <th style={{ padding: 12 }}>Trạng thái</th>
                <th style={{ padding: 12 }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredTuitionRecords.map((r) => {
                const { expected, paid, remaining } = getRecordAmounts(r);
                const isMonthly = r.planType === "monthly";
                return (
                  <tr key={r.id} style={{ borderTop: `1px solid ${P.border}` }}>
                    <td style={{ padding: "11px 12px" }}>
                      <b>{r.studentName}</b>
                      <div style={{ fontSize: 11, color: P.soft }}>{r.phone || "—"}</div>
                    </td>
                    <td style={{ padding: "11px 12px", fontWeight: 600 }}>{r.subject}</td>
                    <td style={{ padding: "11px 12px" }}>
                      {isMonthly
                        ? `Tháng (${vnd(r.feePerSession)}/b)`
                        : r.planType === "lump_sum"
                        ? "1 cục"
                        : "2 đợt"}
                    </td>
                    <td style={{ padding: "11px 12px" }}>
                      <b>{r.sessionsDone}</b>/{r.sessionsTotal}{" "}
                      <button
                        type="button"
                        onClick={() => handleBumpSession(r.id)}
                        style={{
                          marginLeft: 4,
                          padding: "3px 8px",
                          borderRadius: 8,
                          border: `1px solid ${P.pink}`,
                          background: P.roseBg,
                          color: P.deep,
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        +1
                      </button>
                    </td>
                    <td style={{ padding: "11px 12px" }}>
                      <div>Tổng: {vnd(expected)}</div>
                      <div style={{ fontSize: 11, color: P.availText }}>Đã thu: {vnd(paid)}</div>
                    </td>
                    <td
                      style={{
                        padding: "11px 12px",
                        fontWeight: 700,
                        color: remaining > 0 ? P.deep : P.availText,
                      }}
                    >
                      {remaining > 0 ? `Còn ${vnd(remaining)}` : "Đã đủ"}
                    </td>
                    <td style={{ padding: "11px 12px" }}>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {remaining > 0 && (
                          <button
                            type="button"
                            onClick={() => handleRecordInstallment(r.id, "full_100")}
                            style={{
                              padding: "5px 8px",
                              borderRadius: 8,
                              border: "none",
                              background: P.deep,
                              color: P.white,
                              fontSize: 11,
                              fontWeight: 600,
                              cursor: "pointer",
                            }}
                          >
                            Đủ 100%
                          </button>
                        )}
                        {isMonthly && (
                          <button
                            type="button"
                            onClick={() => handleRecordInstallment(r.id, "reset_month")}
                            style={{
                              padding: "5px 8px",
                              borderRadius: 8,
                              border: `1px solid ${P.pink}`,
                              background: P.pastel,
                              fontSize: 11,
                              cursor: "pointer",
                            }}
                          >
                            Tháng mới
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteTuitionRecord(r.id)}
                          style={{
                            padding: "5px 8px",
                            borderRadius: 8,
                            border: `1px solid ${P.border}`,
                            background: P.white,
                            color: P.soft,
                            fontSize: 11,
                            cursor: "pointer",
                          }}
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {tuitionNotice && (
          <div style={{ padding: 12, borderRadius: 12, background: P.pastel, fontWeight: 600, fontSize: 13 }}>
            {tuitionNotice}
          </div>
        )}
      </section>
    );
  };

  const renderFlashcardSection = ({ requireStudentAuth = false } = {}) => {
    if (requireStudentAuth && !auth && !isVerifiedAdmin) {
      return (
        <section style={{ ...card, background: P.roseBg, display: "grid", gap: 10 }}>
          <strong style={{ fontSize: 16, color: P.plum }}>
            Bộ Flashcard dành cho học viên được cấp quyền
          </strong>
          <p style={{ margin: 0, fontSize: 13.5, color: P.soft }}>
            Xác thực email hoặc mã học viên ở Trang chủ hoặc Đăng nhập để xem bộ Flashcard được giao.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" onClick={() => go("home")} style={btnMain}>
              Xác thực ở Trang chủ
            </button>
            <button type="button" onClick={() => go("login")} style={btnSub}>
              Đăng nhập
            </button>
          </div>
        </section>
      );
    }
    const activeDeckObj = decks.find((d) => d.id === fcDeckFilter);
    const readyBulkCount = bulkRows.filter((r) => r.hanzi.trim() && r.meaning.trim()).length;

    return (
      <section
        id="flashcard-builder"
        style={{
          ...card,
          background: `linear-gradient(180deg, ${P.white} 0%, ${P.roseBg} 100%)`,
          display: "grid",
          gap: 18,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 1,
                color: P.deep,
                background: P.pastel,
                padding: "4px 10px",
                borderRadius: 999,
              }}
            >
              FLASHCARD PHÂN TẦNG · {learnedCount}/{flashcards.length} ĐÃ THUỘC · PINYIN MỌI CẤP ĐỘ
            </span>
            <h2
              style={{
                margin: "10px 0 4px",
                fontFamily: '"Playfair Display", serif',
                fontSize: 26,
                color: P.plum,
              }}
            >
              Tạo bộ Flashcard theo HSK & Tập con
            </h2>
            <p style={{ margin: 0, color: P.soft, fontSize: 13.5 }}>
              {activeDeckObj
                ? `${activeDeckObj.level} · ${activeDeckObj.title}`
                : fcLevelFilter !== "ALL"
                ? `Tất cả tập con của ${fcLevelFilter}`
                : "Tất cả cấp độ"}{" "}
              · Tự động Pinyin cho cả từ nâng cao.
            </p>
          </div>
          <button type="button" onClick={handleShuffleFlashcards} style={btnSub}>
            Trộn thẻ
          </button>
        </div>

        <div style={{ display: "grid", gap: 8 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: P.soft }}>Cấp độ:</span>
            {["ALL", ...HSK_LEVELS].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setFcLevelFilter(lvl);
                  setFcDeckFilter("ALL");
                  setFcIndex(0);
                  setFcFlipped(false);
                }}
                style={{
                  padding: "6px 14px",
                  borderRadius: 999,
                  border: `1px solid ${fcLevelFilter === lvl ? P.deep : P.pink}`,
                  background: fcLevelFilter === lvl ? P.deep : P.white,
                  color: fcLevelFilter === lvl ? P.white : P.ink,
                  fontWeight: 600,
                  fontSize: 12.5,
                  cursor: "pointer",
                }}
              >
                {lvl === "ALL"
                  ? `Tất cả (${flashcards.length})`
                  : `${lvl} (${flashcards.filter((f) => f.level === lvl).length})`}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: P.soft }}>Tập con:</span>
            <button
              type="button"
              onClick={() => {
                setFcDeckFilter("ALL");
                setFcIndex(0);
                setFcFlipped(false);
              }}
              style={{
                padding: "5px 12px",
                borderRadius: 999,
                border: `1px solid ${fcDeckFilter === "ALL" ? P.deep : P.border}`,
                background: fcDeckFilter === "ALL" ? P.pastel : P.white,
                color: P.plum,
                fontWeight: 600,
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              Tất cả bài
            </button>
            {decksInLevel.map((d) => {
              const count = flashcards.filter((f) => f.deckId === d.id).length;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setFcDeckFilter(d.id);
                    setFcIndex(0);
                    setFcFlipped(false);
                  }}
                  style={{
                    padding: "5px 12px",
                    borderRadius: 999,
                    border: `1px solid ${fcDeckFilter === d.id ? P.deep : P.pink}`,
                    background: fcDeckFilter === d.id ? P.pastel : P.white,
                    color: P.plum,
                    fontWeight: 600,
                    fontSize: 12,
                    cursor: "pointer",
                  }}
                >
                  {fcLevelFilter === "ALL" ? `${d.level} · ` : ""}
                  {d.title} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {currentCard ? (
          <div style={{ display: "grid", gap: 12, maxWidth: 620, margin: "0 auto", width: "100%" }}>
            <div
              onClick={() => setFcFlipped((v) => !v)}
              style={{
                minHeight: 220,
                borderRadius: 24,
                padding: isMobile ? 20 : 28,
                cursor: "pointer",
                background: fcFlipped
                  ? `linear-gradient(135deg, ${P.pastel} 0%, ${P.roseBg} 100%)`
                  : P.white,
                border: `1.5px solid ${P.pink}`,
                boxShadow: "0 12px 28px rgba(198,120,156,0.12)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                alignItems: "center",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontSize: 12,
                  color: P.soft,
                }}
              >
                <span
                  style={{
                    padding: "3px 10px",
                    borderRadius: 999,
                    background: P.pastel,
                    color: P.availText,
                    fontWeight: 700,
                  }}
                >
                  {currentCard.level} ·{" "}
                  {decks.find((d) => d.id === currentCard.deckId)?.title || "Bài học"}
                </span>
                <span>{fcFlipped ? "Mặt sau" : "Mặt trước"}</span>
              </div>
              {!fcFlipped ? (
                <div style={{ margin: "16px 0" }}>
                  <div
                    style={{
                      fontFamily: '"Noto Serif SC", "Playfair Display", serif',
                      fontSize: isMobile ? 42 : 52,
                      color: P.plum,
                      fontWeight: 500,
                    }}
                  >
                    {currentCard.hanzi}
                  </div>
                  <div style={{ fontSize: 13, color: P.soft, marginTop: 8 }}>
                    Chạm vào thẻ để xem Pinyin & nghĩa
                  </div>
                </div>
              ) : (
                <div style={{ margin: "12px 0", display: "grid", gap: 6 }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: P.plum }}>
                    {currentCard.hanzi}
                  </div>
                  <div style={{ fontSize: 16, fontStyle: "italic", color: P.deep }}>
                    {currentCard.pinyin || "—"}
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 600, color: P.ink }}>
                    {currentCard.meaning}
                  </div>
                  {currentCard.example && (
                    <div style={{ fontSize: 13, color: P.soft, marginTop: 4 }}>
                      Ví dụ: {currentCard.example}
                    </div>
                  )}
                </div>
              )}
              <div style={{ fontSize: 11.5, color: P.soft }}>
                Thẻ {(fcIndex % filteredFlashcards.length) + 1} / {filteredFlashcards.length}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
              <button
                type="button"
                onClick={() => {
                  setFcIndex((i) => (i - 1 + filteredFlashcards.length) % filteredFlashcards.length);
                  setFcFlipped(false);
                }}
                style={btnSub}
              >
                ← Thẻ trước
              </button>
              <button
                type="button"
                onClick={() => speakChinese(currentCard.hanzi)}
                style={btnSub}
              >
                🔊 Nghe
              </button>
              <button
                type="button"
                onClick={() => handleToggleLearned(currentCard.id)}
                style={btnSub}
              >
                {currentCard.learned ? "✓ Đã thuộc" : "Đánh dấu đã thuộc"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFcIndex((i) => (i + 1) % filteredFlashcards.length);
                  setFcFlipped(false);
                }}
                style={btnMain}
              >
                Tiếp theo →
              </button>
              <button
                type="button"
                onClick={() => handleDeleteFlashcard(currentCard.id)}
                style={{ ...btnSub, color: P.deep }}
              >
                Xóa thẻ
              </button>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: "center", color: P.soft, padding: 16 }}>
            Chưa có thẻ nào trong bộ lọc này.
          </div>
        )}

        <form
          onSubmit={handleCreateDeck}
          style={{
            padding: 16,
            borderRadius: 18,
            background: P.white,
            border: `1px solid ${P.border}`,
            display: "grid",
            gap: 10,
          }}
        >
          <strong style={{ fontSize: 14, color: P.plum }}>
            + Tạo tập con (Bài 1, Bài 2...) theo cấp độ
          </strong>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <select
              value={newDeckLevel}
              onChange={(e) => setNewDeckLevel(e.target.value)}
              style={{ ...inp, width: "auto" }}
            >
              {HSK_LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
            <input
              placeholder="Tên bài (vd: Bài 3)"
              value={newDeckUnit}
              onChange={(e) => setNewDeckUnit(e.target.value)}
              style={{ ...inp, width: 140 }}
            />
            <input
              placeholder="Chủ đề ngắn (vd: Hỏi đường - tùy chọn)"
              value={newDeckTitle}
              onChange={(e) => setNewDeckTitle(e.target.value)}
              style={{ ...inp, flex: 1, minWidth: 200 }}
            />
            <button type="submit" style={btnSub}>
              Tạo tập con
            </button>
          </div>
        </form>

        <div
          style={{
            padding: 16,
            borderRadius: 18,
            background: P.white,
            border: `1px solid ${P.pink}`,
            display: "grid",
            gap: 12,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => setFcMode("bulk")}
                style={{
                  padding: "7px 14px",
                  borderRadius: 999,
                  border: `1px solid ${fcMode === "bulk" ? P.deep : P.pink}`,
                  background: fcMode === "bulk" ? P.deep : P.roseBg,
                  color: fcMode === "bulk" ? P.white : P.plum,
                  fontWeight: 600,
                  fontSize: 12.5,
                  cursor: "pointer",
                }}
              >
                Tạo hàng loạt ({bulkRows.length} hàng)
              </button>
              <button
                type="button"
                onClick={() => setFcMode("single")}
                style={{
                  padding: "7px 14px",
                  borderRadius: 999,
                  border: `1px solid ${fcMode === "single" ? P.deep : P.pink}`,
                  background: fcMode === "single" ? P.deep : P.roseBg,
                  color: fcMode === "single" ? P.white : P.plum,
                  fontWeight: 600,
                  fontSize: 12.5,
                  cursor: "pointer",
                }}
              >
                Thêm từng thẻ
              </button>
            </div>
            <select
              value={fcTargetDeckId}
              onChange={(e) => setFcTargetDeckId(e.target.value)}
              style={{ ...inp, width: "auto", minWidth: 220 }}
            >
              {decks.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.level} · {d.title}
                </option>
              ))}
            </select>
          </div>

          {fcMode === "bulk" ? (
            <form onSubmit={handleBulkGridSubmit} style={{ display: "grid", gap: 10 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                <span style={{ fontSize: 12.5, color: P.soft }}>
                  Mỗi hàng là 1 thẻ. Gõ <b>Chữ Hán</b> là tự ra <b>Pinyin</b>.
                </span>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={autoFillAllBulkPinyin}
                    style={{ ...btnSub, padding: "5px 11px", fontSize: 12 }}
                  >
                    Tự điền lại Pinyin
                  </button>
                  <button
                    type="button"
                    onClick={() => addBulkRows(1)}
                    style={{ ...btnSub, padding: "5px 11px", fontSize: 12 }}
                  >
                    + 1 hàng
                  </button>
                  <button
                    type="button"
                    onClick={() => addBulkRows(5)}
                    style={{ ...btnSub, padding: "5px 11px", fontSize: 12 }}
                  >
                    + 5 hàng
                  </button>
                </div>
              </div>
              <div style={{ display: "grid", gap: 8 }}>
                {bulkRows.map((row, idx) => (
                  <div
                    key={row.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: isMobile
                        ? "1fr"
                        : "34px repeat(4, minmax(0, 1fr)) 36px",
                      gap: 8,
                      alignItems: "center",
                      padding: 10,
                      borderRadius: 14,
                      background: P.bg,
                      border: `1px solid ${P.border}`,
                    }}
                  >
                    <span style={{ fontSize: 12, fontWeight: 700, color: P.soft, textAlign: "center" }}>
                      {idx + 1}
                    </span>
                    <input
                      placeholder="Chữ Hán (vd: 愚蠢)"
                      value={row.hanzi}
                      onChange={(e) => updateBulkRow(row.id, { hanzi: e.target.value })}
                      style={{ ...inp, background: P.white }}
                    />
                    <input
                      placeholder="Pinyin (tự điền)"
                      value={row.pinyin}
                      onChange={(e) =>
                        updateBulkRow(row.id, { pinyinManual: true, pinyin: e.target.value })
                      }
                      style={{ ...inp, background: P.white }}
                    />
                    <input
                      placeholder="Nghĩa tiếng Việt"
                      value={row.meaning}
                      onChange={(e) => updateBulkRow(row.id, { meaning: e.target.value })}
                      style={{ ...inp, background: P.white }}
                    />
                    <input
                      placeholder="Ví dụ (tùy chọn)"
                      value={row.example}
                      onChange={(e) => updateBulkRow(row.id, { example: e.target.value })}
                      style={{ ...inp, background: P.white }}
                    />
                    <button
                      type="button"
                      title="Xóa hàng"
                      onClick={() => removeBulkRow(row.id)}
                      style={{
                        height: 38,
                        borderRadius: 10,
                        border: `1px solid ${P.border}`,
                        background: P.white,
                        color: P.deep,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 10,
                  marginTop: 4,
                }}
              >
                <span style={{ fontSize: 12.5, color: P.soft }}>
                  Sẵn sàng lưu: <b>{readyBulkCount}</b> / {bulkRows.length} hàng
                </span>
                <button type="submit" style={btnMain}>
                  Lưu tất cả thẻ
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleAddFlashcard} style={{ display: "grid", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  onClick={handleAutoFillPinyin}
                  style={{ ...btnSub, padding: "5px 11px", fontSize: 12 }}
                >
                  Tự điền lại Pinyin
                </button>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                  gap: 10,
                }}
              >
                <input
                  required
                  placeholder="Chữ Hán (vd: 告别)"
                  value={fcHanzi}
                  onChange={(e) => handleHanziChange(e.target.value)}
                  style={inp}
                />
                <input
                  placeholder="Pinyin (tự điền, có thể sửa)"
                  value={fcPinyin}
                  onChange={(e) => {
                    setFcPinyinManual(true);
                    setFcPinyin(e.target.value);
                  }}
                  style={inp}
                />
                <input
                  required
                  placeholder="Nghĩa tiếng Việt (vd: Từ biệt)"
                  value={fcMeaning}
                  onChange={(e) => setFcMeaning(e.target.value)}
                  style={inp}
                />
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <input
                  placeholder="Câu ví dụ (tùy chọn)"
                  value={fcExample}
                  onChange={(e) => setFcExample(e.target.value)}
                  style={{ ...inp, flex: 1, minWidth: 220 }}
                />
                <button type="submit" style={btnMain}>
                  Thêm thẻ
                </button>
              </div>
            </form>
          )}
          {fcNotice && <div style={{ fontSize: 13, color: P.deep, fontWeight: 600 }}>{fcNotice}</div>}
        </div>
      </section>
    );
  };

  const renderEmailAccessSection = () => (
    <section
      id="email-access"
      style={{ background: P.roseBg, padding: "72px 24px", borderTop: `1px solid ${P.border}` }}
    >
      <div style={{ maxWidth: 1020, margin: "0 auto", display: "grid", gap: 22 }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 2.2, color: P.soft, fontWeight: 600, marginBottom: 10 }}>
            QUYỀN TRUY CẬP HỌC VIÊN · XÁC THỰC MÁY CHỦ
          </div>
          <h2
            style={{
              margin: 0,
              fontFamily: '"Playfair Display", serif',
              fontSize: "clamp(26px, 3.6vw, 34px)",
              color: P.plum,
              fontWeight: 500,
            }}
          >
            Kiểm tra quyền học & cấp quyền cho học viên
          </h2>
          <p style={{ margin: "8px 0 0", color: P.soft, fontSize: 14 }}>
            Học viên nhập email hoặc mã học viên đã được Lylia cấp quyền để mở khu vực học tập &
            tập Flashcard.
          </p>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 18,
          }}
        >
          <form onSubmit={handleCheckStudentEmail} style={{ ...card, display: "grid", gap: 12, alignContent: "start" }}>
            <strong style={{ fontSize: 15, color: P.plum }}>Học viên kiểm tra quyền truy cập</strong>
            <input
              type="email"
              placeholder="Email học viên đã đăng ký"
              value={studentCheckEmail}
              onChange={(e) => setStudentCheckEmail(e.target.value)}
              style={inp}
            />
            <input
              placeholder="Mã học viên (nếu có, vd: LYLIA-HSK1-N01)"
              value={studentCheckCode}
              onChange={(e) => setStudentCheckCode(e.target.value)}
              style={inp}
            />
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button type="submit" disabled={checkingStudent} style={btnMain}>
                {checkingStudent ? "Đang kiểm tra..." : "Kiểm tra & Vào học"}
              </button>
              {auth && (
                <button type="button" onClick={() => go("portal")} style={btnSub}>
                  Mở khu vực học tập
                </button>
              )}
            </div>
            {studentCheckStatus && (
              <div
                style={{
                  padding: 12,
                  borderRadius: 12,
                  fontSize: 13,
                  fontWeight: 600,
                  background: studentCheckStatus.ok ? P.availBg : P.pastel,
                  color: studentCheckStatus.ok ? P.availText : P.deep,
                }}
              >
                {studentCheckStatus.message}
              </div>
            )}
          </form>

          <div style={{ ...card, display: "grid", gap: 12, alignContent: "start" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 8,
                flexWrap: "wrap",
              }}
            >
              <strong style={{ fontSize: 15, color: P.plum }}>
                Quản lý cấp quyền học viên (Chỉ Admin)
              </strong>
              {!isVerifiedAdmin && (
                <button
                  type="button"
                  onClick={() => setShowAdminLogin(true)}
                  style={{ ...btnSub, padding: "5px 11px", fontSize: 12 }}
                >
                  Đăng nhập Admin
                </button>
              )}
            </div>
            {renderAdminLoginBox()}
            {isVerifiedAdmin ? (
              <>
                <form onSubmit={handleGrantEmailAccess} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <input
                    type="email"
                    required
                    placeholder="Email học viên"
                    value={grantEmailInput}
                    onChange={(e) => setGrantEmailInput(e.target.value)}
                    style={{ ...inp, flex: 1, minWidth: 160 }}
                  />
                  <select
                    value={grantCourseId}
                    onChange={(e) => setGrantCourseId(e.target.value)}
                    style={{ ...inp, width: "auto" }}
                  >
                    {ALL.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={grantDeckId}
                    onChange={(e) => setGrantDeckId(e.target.value)}
                    style={{ ...inp, width: "auto" }}
                  >
                    <option value="ALL">Tất cả tập con</option>
                    {decks.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.level} · {d.title}
                      </option>
                    ))}
                  </select>
                  <button type="submit" style={btnMain}>
                    Cấp quyền
                  </button>
                </form>
                <div style={{ display: "grid", gap: 8, maxHeight: 210, overflowY: "auto" }}>
                  {allowedEmails.length === 0 ? (
                    <div style={{ fontSize: 13, color: P.soft }}>
                      Chưa có danh sách email từ máy chủ hoặc đang chờ cấu hình API.
                    </div>
                  ) : (
                    allowedEmails.map((item) => {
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
                            background: P.bg,
                            fontSize: 13,
                          }}
                        >
                          <div>
                            <strong style={{ color: P.plum }}>{item.email}</strong>
                            <span style={{ color: P.soft, marginLeft: 8 }}>
                              · {course.label} · {deck ? `${deck.level} · ${deck.title}` : "Tất cả tập con"}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRevokeEmailAccess(item.email)}
                            style={{
                              padding: "4px 9px",
                              borderRadius: 8,
                              border: `1px solid ${P.border}`,
                              background: P.white,
                              color: P.deep,
                              fontSize: 11.5,
                              cursor: "pointer",
                            }}
                          >
                            Thu hồi
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            ) : (
              <div style={{ fontSize: 13, color: P.soft, lineHeight: 1.6 }}>
                Danh sách email học viên được bảo vệ trên máy chủ. Đăng nhập Admin để xem, cấp hoặc
                thu hồi quyền.
              </div>
            )}
            {grantNotice && (
              <div style={{ fontSize: 12.5, color: P.deep, fontWeight: 600 }}>{grantNotice}</div>
            )}
          </div>
        </div>
      </div>
    </section>
  );

  const renderHomeLanding = () => (
    <div style={{ display: "grid", gap: 0 }}>
      <section
        style={{
          background: `radial-gradient(circle at 12% 35%, ${P.pastel} 0%, transparent 45%), radial-gradient(circle at 90% 18%, #FFEAF3 0%, transparent 48%), linear-gradient(180deg, ${P.white} 0%, ${P.bg} 100%)`,
          padding: "76px 24px 88px",
        }}
      >
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <div style={{ fontSize: 11, letterSpacing: 2.2, color: P.soft, fontWeight: 600, marginBottom: 18 }}>
            LỚP TIẾNG TRUNG · HSK 3.0
          </div>
          <h1
            style={{
              margin: 0,
              fontFamily: '"Playfair Display", serif',
              fontSize: "clamp(38px, 6.2vw, 64px)",
              lineHeight: 1.12,
              color: P.plum,
              fontWeight: 500,
              maxWidth: 680,
            }}
          >
            Chào mừng bạn đến với <em style={{ fontStyle: "italic", fontWeight: 400 }}>Lylia Chinese</em>
          </h1>
          <p style={{ margin: "22px 0 30px", color: P.soft, fontSize: 16, lineHeight: 1.75, maxWidth: 520 }}>
            Hành trình chinh phục tiếng Trung bắt đầu từ những bước nhỏ. Lylia Chinese đồng hành cùng
            bạn xây dựng nền tảng vững chắc và tự tin sử dụng tiếng Trung.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <button
              type="button"
              onClick={scrollToHomePricing}
              style={{
                padding: "13px 26px",
                borderRadius: 999,
                border: "none",
                background: P.deep,
                color: P.white,
                fontWeight: 600,
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              Khám phá khóa học
            </button>
            <button
              type="button"
              onClick={() => go("flashcards")}
              style={{
                padding: "13px 22px",
                borderRadius: 999,
                border: `1px solid ${P.pink}`,
                background: P.white,
                color: P.plum,
                fontWeight: 600,
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              Tạo Flashcard
            </button>
            <button
              type="button"
              onClick={() => go("schedule")}
              style={{
                padding: "13px 22px",
                borderRadius: 999,
                border: `1px solid ${P.pink}`,
                background: P.roseBg,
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
      <section style={{ background: P.white, padding: "76px 24px", textAlign: "center", borderTop: `1px solid ${P.border}` }}>
        <div style={{ maxWidth: 780, margin: "0 auto" }}>
          <div style={{ fontSize: 11, letterSpacing: 2.6, color: P.soft, fontWeight: 600, marginBottom: 16 }}>
            SLOGAN
          </div>
          <div
            style={{
              fontFamily: '"Noto Serif SC", "Playfair Display", serif',
              fontSize: "clamp(28px, 4.6vw, 46px)",
              color: P.plum,
              fontWeight: 500,
              letterSpacing: 1.5,
            }}
          >
            学好中文，遇见更好的自己。
          </div>
          <div style={{ marginTop: 14, fontSize: 14, color: P.soft, fontStyle: "italic" }}>
            Xué hǎo Zhōngwén, yùjiàn gèng hǎo de zìjǐ.
          </div>
        </div>
      </section>
      <section id="home-pricing" style={{ background: P.roseBg, padding: "76px 24px", borderTop: `1px solid ${P.border}` }}>
        <div style={{ maxWidth: 1020, margin: "0 auto" }}>
          <div style={{ fontSize: 11, letterSpacing: 2.2, color: P.soft, fontWeight: 600, marginBottom: 12 }}>
            KHÓA HỌC & HỌC PHÍ
          </div>
          <h2
            style={{
              margin: 0,
              fontFamily: '"Playfair Display", serif',
              fontSize: "clamp(28px, 4vw, 38px)",
              color: P.plum,
              fontWeight: 500,
            }}
          >
            Bốn cấp độ, một lộ trình rõ ràng
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(215px, 1fr))", gap: 16, marginTop: 28 }}>
            {COURSES.map((c) => (
              <div
                key={c.id}
                onClick={() => {
                  setSelectedId(c.id);
                  go("register-course");
                }}
                style={{ ...card, cursor: "pointer", display: "grid", gap: 12 }}
              >
                <div>
                  <div style={{ fontFamily: '"Playfair Display", serif', fontSize: 22, color: P.plum }}>
                    {c.label}
                  </div>
                  <div style={{ fontSize: 12, color: P.soft }}>{c.edition}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: P.soft }}>Nhóm 3–5 người</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: P.plum }}>{feeShort(c.groupFee)}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: P.soft }}>Học riêng 1–1</div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: P.ink }}>{feeShort(c.oneFee)}</div>
                </div>
              </div>
            ))}
          </div>
          <div
            onClick={() => {
              setSelectedId(COMBO.id);
              go("register-course");
            }}
            style={{
              marginTop: 18,
              borderRadius: 20,
              padding: "24px 28px",
              background: `linear-gradient(90deg, ${P.pastel} 0%, #FFEAF3 100%)`,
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
              <div style={{ fontFamily: '"Playfair Display", serif', fontSize: 22, color: P.plum }}>
                {COMBO.label}
              </div>
              <div style={{ fontSize: 13, color: P.soft }}>{COMBO.breakdown}</div>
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
      {renderEmailAccessSection()}
      <section style={{ background: P.bg, padding: "72px 24px", borderTop: `1px solid ${P.border}` }}>
        <div style={{ maxWidth: 1020, margin: "0 auto" }}>
          {renderFlashcardSection({ requireStudentAuth: false })}
        </div>
      </section>
      <section style={{ background: P.roseBg, padding: "72px 24px", borderTop: `1px solid ${P.border}` }}>
        <div style={{ maxWidth: 1020, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
          {SAMPLE_WORDS.map((w) => (
            <div
              key={w.hanzi}
              onClick={() => speakChinese(w.hanzi)}
              style={{ ...card, textAlign: "center", cursor: "pointer" }}
            >
              <div style={{ fontFamily: '"Noto Serif SC", "Playfair Display", serif', fontSize: 34, color: P.plum }}>
                {w.hanzi}
              </div>
              <div style={{ marginTop: 10, fontSize: 14, color: P.soft, fontStyle: "italic" }}>{w.pinyin}</div>
              <div style={{ marginTop: 4, fontSize: 13, color: P.ink }}>{w.meaning}</div>
            </div>
          ))}
        </div>
      </section>
      <footer style={{ background: P.pastel, borderTop: `1px solid ${P.pink}`, padding: "28px 24px" }}>
        <div style={{ maxWidth: 1020, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ fontFamily: '"Playfair Display", serif', fontSize: 13, letterSpacing: 2.2, color: P.plum }}>
              LYLIA CHINESE
            </div>
            <div style={{ fontSize: 11, color: P.soft }}>莉莉中文</div>
          </div>
          <div style={{ textAlign: "right", fontSize: 12, color: P.soft }}>
            <div style={{ color: P.plum, fontWeight: 500 }}>学好中文，遇见更好的自己。</div>
          </div>
        </div>
      </footer>
    </div>
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: `linear-gradient(180deg, ${P.bg} 0%, ${P.roseBg} 50%, ${P.bg} 100%)`,
        color: P.ink,
        fontFamily: '"Be Vietnam Pro", sans-serif',
      }}
    >
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          background: "rgba(255,248,252,0.94)",
          backdropFilter: "blur(8px)",
          borderBottom: `1px solid ${P.border}`,
        }}
      >
        <div
          style={{
            maxWidth: 1040,
            margin: "0 auto",
            padding: "12px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
          }}
        >
          <button
            type="button"
            onClick={() => go("home")}
            style={{ background: "none", border: "none", cursor: "pointer", textAlign: "left" }}
          >
            <div style={{ fontFamily: '"Playfair Display", serif', fontSize: 15, letterSpacing: 2, color: P.plum, fontWeight: 600 }}>
              LYLIA CHINESE
            </div>
            <div style={{ fontSize: 10, color: P.soft }}>莉莉中文</div>
          </button>

          {!isMobile ? (
            <nav style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              {NAV.map(([r, l]) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => go(r)}
                  style={{
                    padding: "7px 12px",
                    borderRadius: 999,
                    border: "none",
                    cursor: "pointer",
                    background: route === r ? P.pastel : "transparent",
                    color: route === r ? P.plum : P.soft,
                    fontWeight: route === r ? 600 : 500,
                    fontSize: 13,
                  }}
                >
                  {l}
                </button>
              ))}
              {isVerifiedAdmin && (
                <>
                  <button
                    type="button"
                    onClick={() => go("admin-tuition")}
                    style={{
                      padding: "7px 12px",
                      borderRadius: 999,
                      border: `1px solid ${P.deep}`,
                      background: route === "admin-tuition" ? P.deep : P.roseBg,
                      color: route === "admin-tuition" ? P.white : P.deep,
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    Học phí
                  </button>
                  <button
                    type="button"
                    onClick={() => go("admin-planner")}
                    style={{
                      padding: "7px 12px",
                      borderRadius: 999,
                      border: `1px solid ${P.deep}`,
                      background: route === "admin-planner" ? P.deep : P.roseBg,
                      color: route === "admin-planner" ? P.white : P.deep,
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    Sổ lịch Admin
                  </button>
                </>
              )}
              {auth ? (
                <button
                  type="button"
                  onClick={() => go("portal")}
                  style={{ ...btnSub, padding: "7px 13px", borderRadius: 999, fontSize: 13 }}
                >
                  Học viên
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => go("login")}
                  style={{ ...btnSub, padding: "7px 13px", borderRadius: 999, fontSize: 13 }}
                >
                  Đăng nhập
                </button>
              )}
            </nav>
          ) : (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              style={{ ...btnSub, padding: "8px 14px", borderRadius: 999, fontSize: 13 }}
            >
              {mobileMenuOpen ? "Đóng" : "Menu"}
            </button>
          )}
        </div>

        {isMobile && mobileMenuOpen && (
          <div
            style={{
              padding: "10px 20px 16px",
              borderTop: `1px solid ${P.border}`,
              background: P.white,
              display: "grid",
              gap: 6,
            }}
          >
            {NAV.map(([r, l]) => (
              <button
                key={r}
                type="button"
                onClick={() => go(r)}
                style={{
                  textAlign: "left",
                  padding: "10px 14px",
                  borderRadius: 12,
                  border: "none",
                  background: route === r ? P.pastel : P.bg,
                  color: P.plum,
                  fontWeight: route === r ? 700 : 500,
                  fontSize: 14,
                }}
              >
                {l}
              </button>
            ))}
            {isVerifiedAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => go("admin-tuition")}
                  style={{ ...btnMain, textAlign: "left" }}
                >
                  Học phí (Admin)
                </button>
                <button
                  type="button"
                  onClick={() => go("admin-planner")}
                  style={{ ...btnSub, textAlign: "left" }}
                >
                  Sổ lịch Admin
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => go(auth ? "portal" : "login")}
              style={{ ...btnSub, textAlign: "left" }}
            >
              {auth ? "Khu vực học viên" : "Đăng nhập học viên"}
            </button>
          </div>
        )}
      </header>

      {route === "home" ? (
        <main>{renderHomeLanding()}</main>
      ) : (
        <main
          style={{
            maxWidth: 1000,
            margin: "0 auto",
            padding: isMobile ? "20px 14px 56px" : "32px 20px 64px",
            display: "grid",
            gap: 22,
          }}
        >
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
                    <div style={{ fontSize: 13, marginBottom: 10 }}>
                      Nhóm: <b>{feeShort(c.groupFee)}</b> · 1–1: <b>{feeShort(c.oneFee)}</b>
                    </div>
                    <button type="button" onClick={() => go("course", c.id)} style={btnMain}>
                      Xem chi tiết
                    </button>
                  </div>
                ))}
              </div>
              <div
                style={{
                  ...card,
                  background: P.pastel,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <div>
                  <strong style={{ fontSize: 18, color: P.plum }}>{COMBO.label}</strong>
                  <div style={{ fontSize: 13, color: P.soft }}>{COMBO.breakdown}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(COMBO.id);
                    go("register-course");
                  }}
                  style={btnMain}
                >
                  Đăng ký gói
                </button>
              </div>
            </section>
          )}
          {route === "course" && (
            <section style={card}>
              <h1 style={{ margin: "0 0 8px", fontFamily: '"Playfair Display", serif', color: P.plum }}>
                {detail.label} ({detail.edition})
              </h1>
              <p style={{ color: P.soft }}>{detail.sum}</p>
              <div style={{ marginBottom: 14 }}>
                Nhóm 3–5: <b>{vnd(detail.groupFee)}</b> · 1:1: <b>{vnd(detail.oneFee)}</b>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedId(detail.id);
                  go("register-course");
                }}
                style={btnMain}
              >
                Đăng ký {detail.label}
              </button>
            </section>
          )}
          {route === "tutor" && (
            <div style={{ display: "grid", gap: 22 }}>
              <section style={card}>
                <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                  {avatarOk && (
                    <img
                      src="/lylia-avatar.jpg"
                      alt="Gia sư Lylia"
                      onError={() => setAvatarOk(false)}
                      style={{
                        width: 92,
                        height: 92,
                        objectFit: "cover",
                        borderRadius: "50%",
                        border: `2px solid ${P.pink}`,
                      }}
                    />
                  )}
                  <div>
                    <h1 style={{ margin: "0 0 6px", fontFamily: '"Playfair Display", serif', color: P.plum }}>
                      Giới thiệu gia sư
                    </h1>
                    <p style={{ color: P.soft, margin: 0 }}>
                      LYLIA CHINESE · Đồng hành từ HSK1 đến HSK4.
                    </p>
                  </div>
                </div>
              </section>
              {renderFlashcardSection({ requireStudentAuth: false })}
            </div>
          )}
          {route === "materials" && (
            <section
              style={{
                ...card,
                display: "grid",
                gap: 18,
                background: `linear-gradient(180deg, ${P.white} 0%, ${P.roseBg} 100%)`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                <div>
                  <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: P.deep, background: P.pastel, padding: "4px 10px", borderRadius: 999 }}>
                    LYLIA CHINESE · NOTION PUBLIC
                  </span>
                  <h1 style={{ margin: "8px 0 4px", fontFamily: '"Playfair Display", serif', fontSize: 28, color: P.plum }}>
                    Kho học liệu & Bài tập
                  </h1>
                </div>
                <a href={NOTION_PUBLIC_URL} target="_blank" rel="noreferrer" style={btnMain}>
                  Mở Notion Public
                </a>
              </div>
              {renderNotionEmbed(NOTION_PUBLIC_URL, "Lylia Chinese Notion Public")}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {HSK_HUBS.map((h) => (
                  <button
                    key={h.level}
                    type="button"
                    onClick={() => setSelectedHubLevel(h.level)}
                    style={{
                      padding: "8px 16px",
                      borderRadius: 999,
                      border: `1px solid ${selectedHubLevel === h.level ? P.deep : P.pink}`,
                      background: selectedHubLevel === h.level ? P.deep : P.white,
                      color: selectedHubLevel === h.level ? P.white : P.ink,
                      fontWeight: 600,
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    {h.level}
                  </button>
                ))}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14 }}>
                <div style={{ padding: 18, borderRadius: 18, background: P.white, border: `1px solid ${P.border}`, display: "grid", gap: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: P.deep }}>SLIDE BÀI GIẢNG</span>
                  <strong>
                    {activeHub.level} · {activeHub.title}
                  </strong>
                  <span style={{ fontSize: 13, color: P.soft }}>{activeHub.slideNote}</span>
                </div>
                <div style={{ padding: 18, borderRadius: 18, background: P.white, border: `1px solid ${P.border}`, display: "grid", gap: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: P.deep }}>BÀI TẬP & ĐÁP ÁN</span>
                  <strong>Luyện theo kỹ năng</strong>
                  <span style={{ fontSize: 13, color: P.soft }}>{activeHub.exerciseNote}</span>
                </div>
                <div style={{ padding: 18, borderRadius: 18, background: P.white, border: `1px solid ${P.border}`, display: "grid", gap: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: P.deep }}>ĐỀ THI & DẠNG ĐỀ</span>
                  <strong>Bộ đề kiểm tra</strong>
                  <span style={{ fontSize: 13, color: P.soft }}>{activeHub.examNote}</span>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                  padding: 16,
                  borderRadius: 16,
                  background: P.white,
                  border: `1px solid ${P.pink}`,
                }}
              >
                <div style={{ fontSize: 13, color: P.soft }}>
                  Cần xem thư mục Drive cũ?{" "}
                  <a
                    href={`https://drive.google.com/drive/folders/${PUBLIC_DRIVE_ID}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: P.deep, fontWeight: 600 }}
                  >
                    Mở Google Drive chung
                  </a>
                </div>
                <a href={NOTION_PUBLIC_URL} target="_blank" rel="noreferrer" style={btnSub}>
                  Vào trang Notion {activeHub.level}
                </a>
              </div>
            </section>
          )}
          {route === "register-course" && (
            <section style={card}>
              <h1 style={{ margin: "0 0 8px", fontFamily: '"Playfair Display", serif', color: P.plum }}>
                Đăng ký khóa học
              </h1>
              <form onSubmit={onSubmitCourse} style={{ display: "grid", gap: 12 }}>
                <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} style={inp}>
                  {ALL.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label} ({c.sessions} buổi)
                    </option>
                  ))}
                </select>
                <select value={mode} onChange={(e) => setMode(e.target.value)} style={inp}>
                  <option value="group">Nhóm 3–5 người</option>
                  <option value="one">1:1</option>
                </select>
                <div style={{ fontSize: 13, color: P.deep, fontWeight: 600 }}>
                  Học phí dự kiến: {vnd(fee)}
                </div>
                <input
                  required
                  placeholder="Họ và tên"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={inp}
                />
                <input
                  required
                  type="tel"
                  placeholder="Số điện thoại / Zalo"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={inp}
                />
                <input
                  type="email"
                  placeholder="Email (tùy chọn)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={inp}
                />
                <input
                  placeholder="Ghi chú"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  style={inp}
                />
                <div
                  style={{
                    display: "grid",
                    gap: 8,
                    padding: 12,
                    borderRadius: 14,
                    border: `1px solid ${P.border}`,
                    background: P.bg,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                    <strong style={{ fontSize: 13 }}>
                      Chọn ca học (tối đa 3 ca/tuần) · Đã chọn: {selectedCourseShiftIds.length}/3
                    </strong>
                    <div style={{ display: "flex", gap: 6 }}>
                      {courseShiftHistory.length > 0 && (
                        <button
                          type="button"
                          onClick={undoCourseShift}
                          style={{ padding: "4px 10px", borderRadius: 999, border: `1px solid ${P.border}`, background: P.white, fontSize: 12, cursor: "pointer" }}
                        >
                          Hoàn tác
                        </button>
                      )}
                      {selectedCourseShiftIds.length > 0 && (
                        <button
                          type="button"
                          onClick={clearCourseShifts}
                          style={{ padding: "4px 10px", borderRadius: 999, border: `1px solid ${P.pink}`, background: P.white, fontSize: 12, cursor: "pointer" }}
                        >
                          Bỏ chọn tất cả
                        </button>
                      )}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {DAYS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setActiveDay(d.id)}
                        style={{
                          padding: "5px 10px",
                          borderRadius: 999,
                          border: `1px solid ${activeDay === d.id ? P.deep : P.border}`,
                          background: activeDay === d.id ? P.deep : P.white,
                          color: activeDay === d.id ? P.white : P.ink,
                          fontSize: 12,
                          cursor: "pointer",
                        }}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {(scheduleByDay[activeDay] || []).map((s) => {
                      const isBooked = s.status !== "available";
                      const isPicked = selectedCourseShiftIds.includes(s.id);
                      const isMaxed = !isPicked && selectedCourseShiftIds.length >= 3;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          disabled={isBooked || isMaxed}
                          onClick={() => toggleCourseShift(s.id)}
                          style={{
                            padding: "7px 11px",
                            borderRadius: 12,
                            border: `1px solid ${isBooked ? P.border : isPicked ? P.deep : P.pink}`,
                            background: isBooked ? P.bookedBg : isPicked ? P.pastel : P.white,
                            color: isBooked ? P.bookedText : P.ink,
                            fontSize: 12,
                            cursor: isBooked || isMaxed ? "not-allowed" : "pointer",
                            opacity: isMaxed ? 0.55 : 1,
                          }}
                        >
                          {isBooked ? "🔒 " : isPicked ? "✓ " : ""}
                          {s.name} ({s.start}–{s.end})
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  <button type="submit" disabled={busy} style={btnMain}>
                    {busy ? "Đang gửi..." : "Gửi đăng ký"}
                  </button>
                  <a href={`https://zalo.me/${ZALO_PHONE}`} target="_blank" rel="noreferrer" style={btnSub}>
                    Mở Zalo
                  </a>
                </div>
              </form>
              {msg && (
                <p
                  style={{
                    color: msgOk ? P.availText : "#9B2C4B",
                    background: msgOk ? P.availBg : "#FFE8EE",
                    padding: "10px 14px",
                    borderRadius: 12,
                    marginTop: 12,
                    fontWeight: 600,
                  }}
                >
                  {msg}
                </p>
              )}
            </section>
          )}
          {route === "login" && (
            <section style={{ ...card, maxWidth: 480 }}>
              <h1 style={{ margin: "0 0 10px", fontFamily: '"Playfair Display", serif', color: P.plum }}>
                Đăng nhập học viên
              </h1>
              <form onSubmit={handleLogin} style={{ display: "grid", gap: 12 }}>
                <input
                  type="email"
                  placeholder="Email đã được cấp quyền"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  style={inp}
                />
                <input
                  placeholder="Mã học viên (nếu có, vd: LYLIA-HSK1-N01)"
                  value={loginCode}
                  onChange={(e) => setLoginCode(e.target.value)}
                  style={inp}
                />
                <button type="submit" disabled={loginBusy} style={btnMain}>
                  {loginBusy ? "Đang xác thực..." : "Vào khu vực học tập"}
                </button>
              </form>
              {loginErr && <p style={{ color: "#9B2C4B", marginTop: 10 }}>{loginErr}</p>}
            </section>
          )}
          {route === "portal" && (
            <div style={{ display: "grid", gap: 22 }}>
              <section
                style={{
                  ...card,
                  display: "grid",
                  gap: 16,
                  background: `linear-gradient(180deg, ${P.white} 0%, ${P.roseBg} 100%)`,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <h1 style={{ margin: 0, fontFamily: '"Playfair Display", serif', color: P.plum }}>
                      Khu vực học tập
                    </h1>
                    {auth && (
                      <p style={{ margin: "4px 0 0" }}>
                        Quyền: <b>{auth.email || auth.code}</b> · Khóa: <b>{auth.course.label}</b>
                      </p>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {auth && (
                      <a href={NOTION_STUDENT_URL} target="_blank" rel="noreferrer" style={btnMain}>
                        Mở Notion bài tập
                      </a>
                    )}
                    {auth && (
                      <button type="button" onClick={handleStudentLogout} style={btnSub}>
                        Đăng xuất
                      </button>
                    )}
                  </div>
                </div>
                {auth ? (
                  <div style={{ display: "grid", gap: 12 }}>
                    {renderNotionEmbed(NOTION_STUDENT_URL, "Notion bài tập học viên")}
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      <a
                        href={`https://drive.google.com/drive/folders/${PRIVATE_DRIVE_ID}`}
                        target="_blank"
                        rel="noreferrer"
                        style={btnSub}
                      >
                        Mở Drive học viên
                      </a>
                    </div>
                  </div>
                ) : (
                  <button type="button" onClick={() => go("login")} style={btnMain}>
                    Đăng nhập học viên
                  </button>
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
