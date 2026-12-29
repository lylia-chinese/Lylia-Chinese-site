import React, { useEffect, useMemo, useState } from "react";

const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || "";
const ZALO_PHONE = import.meta.env.VITE_ZALO_PHONE || "0395194601";
const ADMIN_API_URL = import.meta.env.VITE_ADMIN_API_URL || "/api";
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://sbuiezdkmvayorxyekij.supabase.co";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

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
  waitBg: "#EAF4FB",
  waitText: "#3C6E91",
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
  { id: "hsk1", label: "HSK 1", sessions: 15, groupFee: 1800000, oneFee: 2450000, code: "LYLIA-HSK1", sum: "Pinyin, thanh điệu & mẫu câu nền tảng" },
  { id: "hsk2", label: "HSK 2", sessions: 20, groupFee: 2300000, oneFee: 3100000, code: "LYLIA-HSK2", sum: "Mở rộng mẫu câu đời sống & phản xạ" },
  { id: "hsk3", label: "HSK 3", sessions: 35, groupFee: 3500000, oneFee: 4750000, code: "LYLIA-HSK3", sum: "Tường thuật, học tập & viết đoạn cơ bản" },
  { id: "hsk4", label: "HSK 4", sessions: 45, groupFee: 4500000, oneFee: 6100000, code: "LYLIA-HSK4", sum: "Lập luận, đọc hiểu sâu & bứt tốc" },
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
const DEFAULT_SESSIONS_BY_LEVEL = {
  HSK1: 15,
  HSK2: 20,
  HSK3: 35,
  HSK4: 45,
};

const TRIAL_QUOTA = 5;
const PLANNER_STORAGE_KEY = "lylia_year_planner_v1";
const TRIAL_STORAGE_KEY = "lylia_trial_waitlist_v1";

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
  return new Date(monday.getUTCFullYear(), monday.getUTCMonth(), monday.getUTCDate());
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

  // Sổ lịch ghi chú theo tuần trong năm (chỉ admin dùng)
  const nowDate = useMemo(() => new Date(), []);
  const [plannerYear, setPlannerYear] = useState(() => nowDate.getFullYear());
  const [plannerWeek, setPlannerWeek] = useState(() => Math.min(52, Math.max(1, getISOWeekNumber(nowDate))));
  const [plannerDay, setPlannerDay] = useState(1);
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
        if (!cancelled && Array.isArray(data?.waitlist)) {
          setWaitlist(data.waitlist);
        }
      } catch {}
    })();
    return () => { cancelled = true; };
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

  function openShiftForm(shift, preset = null) {
    setSelectedShift(shift);
    setShiftNotice("");
    setBackupShiftIds([]);
    if (preset) {
      setShiftCourse(preset.course_level || "HSK1");
      setShiftClassType("group");
    }
  }

  function toggleBackupShift(shiftId) {
    setBackupShiftIds((prev) => {
      if (prev.includes(shiftId)) return prev.filter((x) => x !== shiftId);
      if (prev.length >= 2) return prev;
      return [...prev, shiftId];
    });
  }

  function toggleCourseShift(shiftId) {
    setSelectedCourseShiftIds((prev) => {
      let next = prev;
      if (prev.includes(shiftId)) {
        next = prev.filter((x) => x !== shiftId);
      } else if (prev.length < 3) {
        next = [...prev, shiftId];
      }
      if (next !== prev) {
        setCourseShiftHistory((hist) => [...hist, prev]);
      }
      return next;
    });
  }

  function undoCourseShift() {
    setCourseShiftHistory((hist) => {
      if (hist.length === 0) return hist;
      const previous = hist[hist.length - 1];
      setSelectedCourseShiftIds(previous);
      return hist.slice(0, -1);
    });
  }

  function clearCourseShifts() {
    setSelectedCourseShiftIds((prev) => {
      if (prev.length > 0) {
        setCourseShiftHistory((hist) => [...hist, prev]);
      }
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
        setShiftNotice(`Ca ${selectedShift.name} đã đủ ${TRIAL_QUOTA}/${TRIAL_QUOTA} học viên chờ học thử, Lylia sẽ mở buổi sớm.`);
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
        created_at: new Date().toISOString(),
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

      setShiftNotice(
        updated.length >= TRIAL_QUOTA
          ? `Ca ${selectedShift.name} đã đủ ${TRIAL_QUOTA}/${TRIAL_QUOTA} học viên — sẵn sàng mở 1 buổi học thử!`
          : `Đã vào danh sách chờ học thử (${updated.length}/${TRIAL_QUOTA} học viên) cho ca ${selectedShift.name}.`
      );
      setShiftName("");
      setShiftPhone("");
      setShiftNote("");
      setBackupShiftIds([]);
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
        setShiftNotice(
          shiftClassType === "group"
            ? `Đã vào danh sách chờ nhóm (${data.item.student_alias}, ${fixedSessions} buổi mặc định). Người sau sẽ thấy ca này để ghép lớp.`
            : "Đã gửi yêu cầu đăng ký, Lylia sẽ liên hệ xác nhận lịch học với bạn."
        );
      } else {
        setShiftNotice("Đã ghi nhận yêu cầu. Lylia sẽ liên hệ xác nhận sớm với bạn.");
      }
      setShiftName("");
      setShiftPhone("");
      setShiftNote("");
      setBackupShiftIds([]);
    } catch {
      setShiftNotice("Không gửi được yêu cầu. Vui lòng thử lại hoặc nhắn Zalo cho Lylia.");
    } finally {
      setSubmittingShift(false);
    }
  }

  function handleMarkTrialScheduled(shiftId) {
    setTrialWaitlist((prev) =>
      prev.map((item) => (item.shift_id === shiftId && item.status !== "scheduled" ? { ...item, status: "scheduled" } : item))
    );
    setShiftNotice("Đã ghi nhận mở 1 buổi học thử và reset hàng chờ học thử của ca này.");
  }

  async function handleUpdateWaitlistStatus(itemId, status) {
    if (!adminToken) return;
    const res = await fetch(`${ADMIN_API_URL}/waitlist/${encodeURIComponent(itemId)}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setWaitlist((prev) => prev.map((w) => (w.id === itemId ? { ...w, status } : w)));
      setShiftNotice(status === "matched" ? "Đã đánh dấu đã ghép lớp." : "Đã hủy phiếu chờ.");
    }
  }

  async function handleAdminLogin(e) {
    e.preventDefault();
    setAdminLoginErr("");
    if (!SUPABASE_ANON_KEY) {
      setAdminLoginErr("Thiếu VITE_SUPABASE_ANON_KEY trên Vercel.");
      return;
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
        setAdminLoginErr(data?.error_description || data?.msg || "Đăng nhập admin thất bại.");
        return;
      }
      sessionStorage.setItem("lylia_admin_token", data.access_token);
      sessionStorage.setItem("lylia_admin_email", data.user?.email || adminEmailInput.trim());
      setAdminToken(data.access_token);
      setAdminEmailLogged(data.user?.email || adminEmailInput.trim());
      setAdminPasswordInput("");
      setShowAdminLogin(false);
      setAdminEditMode(true);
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
    setAdminToken("");
    setAdminEmailLogged("");
    setAdminEditMode(false);
    setLastAdminShiftChange(null);
    setEditingCellKey("");
    if (route === "admin-planner") go("home");
    setShiftNotice("Đã đăng xuất quyền admin.");
  }

  async function handleSetShiftStatus(shift, nextStatus, { isUndo = false } = {}) {
    if (!isVerifiedAdmin || !adminToken) {
      setShowAdminLogin(true);
      return;
    }
    const prevStatus = shift.status;
    const targetDay = shift.dayOfWeek || activeDay;
    setSavingShiftId(shift.id);
    setShiftNotice("");
    try {
      const res = await fetch(`${ADMIN_API_URL}/shifts/${encodeURIComponent(shift.id)}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ day_of_week: targetDay, status: nextStatus, updated_at: new Date().toISOString() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setShiftNotice(data?.error || `Backend từ chối cập nhật (mã ${res.status}).`);
        return;
      }
      setScheduleByDay((prev) => ({
        ...prev,
        [targetDay]: (prev[targetDay] || []).map((s) =>
          s.id === shift.id ? { ...s, status: nextStatus, hasDayOverride: true } : s
        ),
      }));
      if (!isUndo) {
        setLastAdminShiftChange({
          shiftId: shift.id,
          shiftName: shift.name,
          dayOfWeek: targetDay,
          previousStatus: prevStatus,
          nextStatus,
        });
      } else {
        setLastAdminShiftChange(null);
      }
      setShiftNotice(`Đã cập nhật ${shift.name} sang "${nextStatus === "available" ? "Còn trống" : "Đã kín lịch"}".`);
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
    const key = makePlannerKey(plannerYear, plannerWeek, dayId, baseShift.id);
    const existing = plannerNotes[key] || {};
    setEditingCellKey(key);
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
      [key]: {
        students: draftStudents.trim(),
        level: draftLevel,
        status: draftStatus,
        memo: draftMemo.trim(),
        updatedAt: new Date().toLocaleString("vi-VN"),
      },
    }));
    setEditingCellKey("");
    setPlannerSavedNotice(`Đã lưu ghi chú Tuần ${plannerWeek}/${plannerYear} · ${DAYS.find((d) => d.id === dayId)?.label} · ${baseShift.name}.`);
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
    setPlannerSavedNotice("");
  }

  async function onSubmitCourse(e) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      if (APPS_SCRIPT_URL) {
        const orderCode = `LYLIA-${Date.now().toString().slice(-6)}`;
        const noteText = String(note || "").trim();
        const formatMatch = noteText.match(/\b(online|trực tiếp|offline)\b/i);
        const formatVal = formatMatch
          ? (/offline|trực tiếp/i.test(formatMatch[1]) ? "Trực tiếp" : "Online")
          : (shiftFormat || "Online");

        const allShiftsFlat = DAYS.flatMap((d) =>
          (scheduleByDay[d.id] || []).map((s) => ({ ...s, dayLabel: d.label }))
        );
        const pickedShifts = allShiftsFlat.filter((s) => selectedCourseShiftIds.includes(s.id));
        const pickedShiftsText = pickedShifts
          .map((s) => `${s.dayLabel} ${s.name} (${s.start}–${s.end})`)
          .join("; ");
        const slotMatch = noteText.match(/(ca\s*\d+|ca\s*phụ\s*sáng|ca\s*tối|\d{1,2}:\d{2}\s*[-–]\s*\d{1,2}:\d{2})/i);
        const shiftSlotVal =
          pickedShiftsText ||
          slotMatch?.[0] ||
          (selectedShift ? `${selectedShift.name} (${selectedShift.start}–${selectedShift.end})` : "");
        const sessionCount = active.sessions;
        const levelDetailVal = email ? `${sessionCount} buổi mặc định · Email: ${email}` : `${sessionCount} buổi mặc định`;
        const goalText = pickedShiftsText
          ? `${noteText ? `${noteText} · ` : ""}Ca đăng ký (${pickedShifts.length}/3): ${pickedShiftsText}`
          : noteText;

        const payload = {
          orderType: "Đăng ký khóa",
          name: String(name || "").trim(),
          phone: String(phone || "").trim(),
          email: String(email || "").trim(),
          levelDetail: levelDetailVal,
          goal: goalText,
          level: active.label,
          format: formatVal,
          mode,
          modeLabel,
          shiftSlot: shiftSlotVal,
          totalFee: fee,
          orderCode,
          note: noteText,
        };

        await fetch(APPS_SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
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

  const renderShiftPoolBadge = (shift) => {
    const queue = waitlistByShift[shift.id] || [];
    const trialQueue = trialByShift[shift.id] || [];
    const isAvail = shift.status === "available";
    const canEdit = Boolean(isVerifiedAdmin && adminToken && adminEditMode);
    const busyRow = savingShiftId === shift.id;

    return (
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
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
          <span style={{ padding: "5px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600, background: P.waitBg, color: P.waitText }}>
            👥 Chờ {queue.length}/3
          </span>
        )}

        {trialQueue.length > 0 && (
          <span style={{ padding: "5px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600, background: "#FFF1D6", color: "#8A5A00" }}>
            🎓 Học thử {trialQueue.length}/{TRIAL_QUOTA}
          </span>
        )}

        {canEdit && (
          <div style={{ display: "inline-flex", gap: 6 }}>
            <button
              type="button"
              disabled={busyRow || isAvail}
              onClick={(e) => { e.stopPropagation(); handleSetShiftStatus(shift, "available"); }}
              style={{ padding: "5px 10px", borderRadius: 10, border: `1px solid ${P.pink}`, background: isAvail ? P.pastel : P.white, color: P.availText, fontSize: 12, fontWeight: 600, cursor: "pointer" }}
            >
              Còn trống
            </button>
            <button
              type="button"
              disabled={busyRow || !isAvail}
              onClick={(e) => { e.stopPropagation(); handleSetShiftStatus(shift, "booked"); }}
              style={{ padding: "5px 10px", borderRadius: 10, border: `1px solid ${P.border}`, background: !isAvail ? P.bookedBg : P.white, color: P.bookedText, fontSize: 12, fontWeight: 600, cursor: "pointer" }}
            >
              Đã kín lịch
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderScheduleSection = () => {
    const pickedQueue = selectedShift ? waitlistByShift[selectedShift.id] || [] : [];
    const pickedTrialQueue = selectedShift ? trialByShift[selectedShift.id] || [] : [];
    const otherShiftsSameDay = dayShifts.filter((s) => s.id !== selectedShift?.id && s.status === "available");
    const fixedSessions = DEFAULT_SESSIONS_BY_LEVEL[shiftCourse] || 15;

    return (
      <section style={{ ...card, background: `linear-gradient(180deg, ${P.white} 0%, #FFF3F8 100%)` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.1, color: P.deep, background: P.pastel, padding: "4px 10px", borderRadius: 999 }}>LYLIA CHINESE</span>
            <h2 style={{ margin: "10px 0 4px", fontFamily: '"Playfair Display", serif', fontSize: 26, color: P.ink }}>LỊCH HỌC & GHÉP NHÓM LINH HOẠT</h2>
            <p style={{ margin: 0, color: P.soft, fontSize: 14 }}>Bấm vào ca học để ghép nhóm, vào danh sách chờ học thử (đủ 5 người mở 1 buổi) hoặc xem hàng chờ.</p>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {isVerifiedAdmin ? (
              <>
                <button type="button" onClick={() => go("admin-planner")} style={btnMain}>
                  Sổ lịch Admin
                </button>
                <button type="button" onClick={() => setAdminEditMode((v) => !v)} style={btnSub}>
                  {adminEditMode ? "Xong chỉnh sửa" : "Chỉnh sửa lịch học"}
                </button>
                <button type="button" onClick={handleAdminLogout} style={{ ...btnSub, fontSize: 12 }}>
                  Thoát admin ({adminEmailLogged || "admin"})
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setShowAdminLogin((v) => !v)} style={{ ...btnSub, fontSize: 12 }}>
                Đăng nhập admin
              </button>
            )}
          </div>
        </div>

        {!isVerifiedAdmin && showAdminLogin && (
          <form onSubmit={handleAdminLogin} style={{ marginTop: 14, padding: 14, borderRadius: 16, background: P.white, border: `1px solid ${P.pink}`, display: "grid", gap: 10 }}>
            <strong style={{ fontSize: 14 }}>Đăng nhập tài khoản admin</strong>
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
          {DAYS.map((d) => {
            const activeTab = d.id === activeDay;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => { setActiveDay(d.id); setSelectedShift(null); }}
                style={{
                  padding: "8px 14px",
                  borderRadius: 999,
                  border: `1px solid ${activeTab ? P.deep : P.border}`,
                  background: activeTab ? P.deep : P.white,
                  color: activeTab ? P.white : P.ink,
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                {d.label}
              </button>
            );
          })}
        </div>

        {!hasAnyDayOverride && (
          <div style={{ background: "#EBF4FA", border: `1px solid ${P.blue}`, color: P.ink, borderRadius: 14, padding: "10px 14px", fontSize: 13, marginBottom: 14 }}>
            Đang hiển thị khung giờ trống chung; bạn vẫn có thể bấm vào từng ca để ghép nhóm hoặc chờ học thử.
          </div>
        )}

        {!isMobile ? (
          <div style={{ overflowX: "auto", borderRadius: 16, border: `1px solid ${P.border}`, background: P.white }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ background: P.pastel, color: P.ink, textAlign: "left" }}>
                  <th style={{ padding: "12px 16px" }}>Ca học</th>
                  <th style={{ padding: "12px 16px" }}>Thời gian</th>
                  <th style={{ padding: "12px 16px" }}>Trạng thái & Hàng chờ</th>
                </tr>
              </thead>
              <tbody>
                {dayShifts.map((s) => {
                  const isPicked = selectedShift?.id === s.id;
                  return (
                    <tr
                      key={s.id}
                      onClick={() => openShiftForm(s)}
                      style={{ borderTop: `1px solid ${P.border}`, cursor: "pointer", background: isPicked ? "#FFF0F6" : P.white }}
                    >
                      <td style={{ padding: "13px 16px", fontWeight: 600 }}>{s.name}</td>
                      <td style={{ padding: "13px 16px", color: P.soft }}>{s.start} – {s.end}</td>
                      <td style={{ padding: "13px 16px" }}>{renderShiftPoolBadge(s)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {dayShifts.map((s) => (
              <div
                key={s.id}
                onClick={() => openShiftForm(s)}
                style={{ padding: 14, borderRadius: 16, border: `1px solid ${P.border}`, background: P.white, display: "grid", gap: 8, cursor: "pointer" }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ color: P.ink }}>{s.name}</strong>
                  <span style={{ fontSize: 13, color: P.soft }}>{s.start} – {s.end}</span>
                </div>
                {renderShiftPoolBadge(s)}
              </div>
            ))}
          </div>
        )}

        {selectedShift && (
          <div style={{ marginTop: 18, padding: 18, borderRadius: 18, background: P.white, border: `1px solid ${P.pink}`, display: "grid", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <strong>{DAYS.find((d) => d.id === selectedShift.dayOfWeek)?.label} · {selectedShift.name} ({selectedShift.start} – {selectedShift.end})</strong>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => setShiftClassType("group")}
                  style={{ padding: "6px 12px", borderRadius: 999, border: `1px solid ${shiftClassType === "group" ? P.deep : P.border}`, background: shiftClassType === "group" ? P.pastel : P.white, color: P.ink, fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                >
                  Ghép nhóm
                </button>
                <button
                  type="button"
                  onClick={() => setShiftClassType("trial")}
                  style={{ padding: "6px 12px", borderRadius: 999, border: `1px solid ${shiftClassType === "trial" ? "#8A5A00" : P.border}`, background: shiftClassType === "trial" ? "#FFF1D6" : P.white, color: "#6E4700", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                >
                  Chờ học thử ({pickedTrialQueue.length}/{TRIAL_QUOTA})
                </button>
                <button type="button" onClick={() => setSelectedShift(null)} style={{ background: "none", border: "none", color: P.soft, cursor: "pointer" }}>Đóng</button>
              </div>
            </div>

            {shiftClassType === "trial" ? (
              <div style={{ padding: 12, borderRadius: 14, background: "#FFF9EC", border: "1px solid #F2D69A", display: "grid", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#7A4E00" }}>
                    Danh sách chờ học thử: {pickedTrialQueue.length}/{TRIAL_QUOTA} học viên (đủ 5 người mở 1 buổi)
                  </div>
                  {isVerifiedAdmin && adminToken && pickedTrialQueue.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleMarkTrialScheduled(selectedShift.id)}
                      style={{ ...btnMain, padding: "5px 12px", fontSize: 12, background: "#8A5A00" }}
                    >
                      Đã mở buổi học thử (reset)
                    </button>
                  )}
                </div>
                <div style={{ fontSize: 12, color: P.soft }}>
                  {pickedTrialQueue.length >= TRIAL_QUOTA
                    ? "Đã đủ 5 học viên! Lylia có thể mở 1 buổi học thử cho ca này."
                    : `Còn thiếu ${TRIAL_QUOTA - pickedTrialQueue.length} học viên nữa để mở buổi học thử.`}
                </div>
              </div>
            ) : (
              <div style={{ padding: 12, borderRadius: 14, background: "#F7FBFF", border: `1px solid ${P.blue}` }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: P.waitText, marginBottom: 6 }}>
                  Danh sách chờ ẩn danh ({pickedQueue.length} người đang đợi)
                </div>
                {pickedQueue.length === 0 ? (
                  <div style={{ fontSize: 13, color: P.soft }}>Chưa có ai chờ ở ca này. Bạn có thể là người mở hàng chờ!</div>
                ) : (
                  <div style={{ display: "grid", gap: 8 }}>
                    {pickedQueue.map((w) => (
                      <div key={w.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, fontSize: 13, background: P.white, padding: "8px 12px", borderRadius: 10 }}>
                        <span><b>{w.student_alias}</b> · {w.course_level} · {DEFAULT_SESSIONS_BY_LEVEL[w.course_level] || w.desired_sessions || 15} buổi</span>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button type="button" onClick={() => openShiftForm(selectedShift, w)} style={{ ...btnSub, padding: "5px 10px", fontSize: 12 }}>
                            Ghép vào nhóm này
                          </button>
                          {isVerifiedAdmin && adminToken && (
                            <button type="button" onClick={() => handleUpdateWaitlistStatus(w.id, "matched")} style={{ ...btnMain, padding: "5px 10px", fontSize: 12 }}>
                              Đã ghép
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleSubmitShiftRequest} style={{ display: "grid", gap: 12 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 10 }}>
                <select value={shiftCourse} onChange={(e) => setShiftCourse(e.target.value)} style={inp}>
                  <option value="HSK1">HSK1</option>
                  <option value="HSK2">HSK2</option>
                  <option value="HSK3">HSK3</option>
                  <option value="HSK4">HSK4</option>
                </select>
                <select value={shiftClassType} onChange={(e) => setShiftClassType(e.target.value)} style={inp}>
                  <option value="group">Ghép nhóm (danh sách chờ)</option>
                  <option value="trial">Chờ học thử (5 người mở 1 buổi)</option>
                  <option value="one">Học 1:1</option>
                </select>
                <select value={shiftFormat} onChange={(e) => setShiftFormat(e.target.value)} style={inp}>
                  <option value="Online">Online</option>
                  <option value="Trực tiếp">Trực tiếp</option>
                </select>
                <div style={{ ...inp, background: "#FAF5F8", color: P.soft, display: "flex", alignItems: "center" }}>
                  {shiftClassType === "trial" ? `Học thử: ${pickedTrialQueue.length}/${TRIAL_QUOTA} người` : `Mặc định: ${fixedSessions} buổi`}
                </div>
              </div>

              {shiftClassType === "group" && otherShiftsSameDay.length > 0 && (
                <div>
                  <div style={{ fontSize: 12, color: P.soft, marginBottom: 6 }}>Ca dự phòng cùng ngày (chọn tối đa 2 ca nếu ca chính thiếu người):</div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {otherShiftsSameDay.map((alt) => {
                      const picked = backupShiftIds.includes(alt.id);
                      return (
                        <button
                          key={alt.id}
                          type="button"
                          onClick={() => toggleBackupShift(alt.id)}
                          style={{
                            padding: "6px 10px",
                            borderRadius: 999,
                            border: `1px solid ${picked ? P.deep : P.border}`,
                            background: picked ? P.pastel : P.white,
                            color: P.ink,
                            fontSize: 12,
                            cursor: "pointer",
                          }}
                        >
                          {picked ? "✓ " : ""}{alt.name} ({alt.start})
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 10 }}>
                <input required placeholder="Họ và tên (chỉ admin thấy)" value={shiftName} onChange={(e) => setShiftName(e.target.value)} style={inp} />
                <input required type="tel" placeholder="Số điện thoại / Zalo (chỉ admin thấy)" value={shiftPhone} onChange={(e) => setShiftPhone(e.target.value)} style={inp} />
              </div>
              <input placeholder="Ghi chú (trình độ, mục tiêu...)" value={shiftNote} onChange={(e) => setShiftNote(e.target.value)} style={inp} />
              <button type="submit" disabled={submittingShift} style={btnMain}>
                {submittingShift
                  ? "Đang gửi..."
                  : shiftClassType === "trial"
                    ? `Vào danh sách chờ học thử (${pickedTrialQueue.length}/${TRIAL_QUOTA})`
                    : shiftClassType === "group"
                      ? "Vào danh sách chờ ghép nhóm"
                      : "Gửi yêu cầu đăng ký ca"}
              </button>
            </form>
          </div>
        )}

        {(shiftNotice || (isVerifiedAdmin && lastAdminShiftChange)) && (
          <div style={{ marginTop: 12, padding: 12, borderRadius: 12, background: P.pastel, color: P.ink, fontWeight: 600, fontSize: 14, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span>{shiftNotice}</span>
            {isVerifiedAdmin && lastAdminShiftChange && (
              <button
                type="button"
                disabled={savingShiftId === lastAdminShiftChange.shiftId}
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
          <h1 style={{ margin: 0, fontFamily: '"Playfair Display", serif' }}>Sổ lịch theo dõi (Chỉ Admin)</h1>
          <p style={{ margin: 0, color: P.soft, fontSize: 14 }}>Trang này chỉ dành cho admin quản lý danh sách học viên, trình độ và ghi chú từng ca theo tuần.</p>
          <form onSubmit={handleAdminLogin} style={{ display: "grid", gap: 10 }}>
            <input type="email" required placeholder="Email admin" value={adminEmailInput} onChange={(e) => setAdminEmailInput(e.target.value)} style={inp} />
            <input type="password" required placeholder="Mật khẩu" value={adminPasswordInput} onChange={(e) => setAdminPasswordInput(e.target.value)} style={inp} />
            <button type="submit" disabled={adminLoggingIn} style={btnMain}>{adminLoggingIn ? "Đang đăng nhập..." : "Đăng nhập admin"}</button>
          </form>
          {adminLoginErr && <div style={{ color: "#A62626", fontSize: 13 }}>{adminLoginErr}</div>}
        </section>
      );
    }

    const activeWeekDayInfo = weekDates.find((d) => d.id === plannerDay) || weekDates[0];

    return (
      <section style={{ ...card, background: "linear-gradient(180deg, #FFFDF9 0%, #FFF4F8 100%)", display: "grid", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", borderBottom: `1px dashed ${P.pink}`, paddingBottom: 14 }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: P.deep, background: P.pastel, padding: "4px 10px", borderRadius: 999 }}>ADMIN PLANNER · 52 TUẦN</span>
            <h1 style={{ margin: "8px 0 4px", fontFamily: '"Playfair Display", serif', fontSize: 26 }}>SỔ LỊCH GHI CHÚ TRONG NĂM</h1>
            <p style={{ margin: 0, color: P.soft, fontSize: 13 }}>Lật từng tuần như cuốn sổ tay — bấm <b>Chỉnh sửa</b> ngay trên từng ca để ghi ai đang học, trình độ nào.</p>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <button type="button" onClick={() => shiftPlannerWeek(-1)} style={btnSub}>← Tuần trước</button>
            <div style={{ padding: "9px 14px", borderRadius: 14, background: P.white, border: `1px solid ${P.pink}`, fontWeight: 700, fontSize: 13 }}>
              Tuần {plannerWeek}/52 · {plannerYear} ({weekDates[0]?.labelDate} – {weekDates[6]?.labelDate})
            </div>
            <button type="button" onClick={() => shiftPlannerWeek(1)} style={btnMain}>Lật tuần sau →</button>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          {weekDates.map((d) => {
            const isSel = d.id === plannerDay;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => { setPlannerDay(d.id); setEditingCellKey(""); }}
                style={{
                  padding: "7px 13px",
                  borderRadius: 999,
                  border: `1px solid ${isSel ? P.deep : P.border}`,
                  background: isSel ? P.deep : P.white,
                  color: isSel ? P.white : P.ink,
                  fontWeight: 600,
                  fontSize: 12,
                  cursor: "pointer",
                }}
              >
                {d.label} ({d.labelDate})
              </button>
            );
          })}
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          {BASE_SHIFTS.map((baseShift) => {
            const key = makePlannerKey(plannerYear, plannerWeek, plannerDay, baseShift.id);
            const entry = plannerNotes[key] || {};
            const isEditing = editingCellKey === key;
            const liveShiftId = `${plannerDay}-${baseShift.id}`;
            const trialCount = (trialByShift[liveShiftId] || []).length;

            return (
              <div key={key} style={{ padding: 16, borderRadius: 16, background: P.white, border: `1px solid ${isEditing ? P.deep : P.border}`, display: "grid", gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <strong style={{ fontSize: 15 }}>{activeWeekDayInfo?.label} · {baseShift.name}</strong>
                    <span style={{ fontSize: 12, color: P.soft }}>{baseShift.start}–{baseShift.end}</span>
                    {entry.level && (
                      <span style={{ padding: "3px 9px", borderRadius: 999, fontSize: 11, fontWeight: 700, background: P.pastel, color: P.availText }}>
                        {entry.level}
                      </span>
                    )}
                    {entry.status && (
                      <span style={{ padding: "3px 9px", borderRadius: 999, fontSize: 11, fontWeight: 600, background: P.waitBg, color: P.waitText }}>
                        {entry.status}
                      </span>
                    )}
                    {trialCount > 0 && (
                      <span style={{ padding: "3px 9px", borderRadius: 999, fontSize: 11, fontWeight: 600, background: "#FFF1D6", color: "#8A5A00" }}>
                        Chờ học thử: {trialCount}/{TRIAL_QUOTA}
                      </span>
                    )}
                  </div>
                  {!isEditing ? (
                    <button type="button" onClick={() => startEditPlannerCell(plannerDay, baseShift)} style={{ ...btnSub, padding: "6px 12px", fontSize: 12 }}>
                      Chỉnh sửa
                    </button>
                  ) : (
                    <div style={{ display: "flex", gap: 6 }}>
                      <button type="button" onClick={() => savePlannerCell(plannerDay, baseShift)} style={{ ...btnMain, padding: "6px 12px", fontSize: 12 }}>
                        Lưu trang
                      </button>
                      <button type="button" onClick={() => setEditingCellKey("")} style={{ ...btnSub, padding: "6px 12px", fontSize: 12 }}>
                        Hủy
                      </button>
                    </div>
                  )}
                </div>

                {!isEditing ? (
                  <div style={{ fontSize: 13, color: entry.students || entry.memo ? P.ink : P.soft, lineHeight: 1.6 }}>
                    <div><b>Học viên:</b> {entry.students || "Chưa ghi"}</div>
                    {entry.memo && <div><b>Ghi chú:</b> {entry.memo}</div>}
                    {entry.updatedAt && <div style={{ fontSize: 11, color: P.soft, marginTop: 4 }}>Cập nhật: {entry.updatedAt}</div>}
                  </div>
                ) : (
                  <div style={{ display: "grid", gap: 10 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 10 }}>
                      <input
                        placeholder="Danh sách học viên (vd: Lan, Minh, HSK1-N02)"
                        value={draftStudents}
                        onChange={(e) => setDraftStudents(e.target.value)}
                        style={inp}
                      />
                      <select value={draftLevel} onChange={(e) => setDraftLevel(e.target.value)} style={inp}>
                        <option value="HSK1">HSK1</option>
                        <option value="HSK2">HSK2</option>
                        <option value="HSK3">HSK3</option>
                        <option value="HSK4">HSK4</option>
                        <option value="Học thử">Học thử</option>
                      </select>
                      <select value={draftStatus} onChange={(e) => setDraftStatus(e.target.value)} style={inp}>
                        <option value="Đang học">Đang học</option>
                        <option value="Đủ 5 người chờ thử">Đủ 5 người chờ thử</option>
                        <option value="Trống ca">Trống ca</option>
                        <option value="Nghỉ / Đổi lịch">Nghỉ / Đổi lịch</option>
                      </select>
                    </div>
                    <input
                      placeholder="Ghi chú buổi học / bài đang dạy / học phí..."
                      value={draftMemo}
                      onChange={(e) => setDraftMemo(e.target.value)}
                      style={inp}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {plannerSavedNotice && (
          <div style={{ padding: 12, borderRadius: 12, background: P.pastel, color: P.ink, fontWeight: 600, fontSize: 13 }}>
            {plannerSavedNotice}
          </div>
        )}
      </section>
    );
  };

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
            {isVerifiedAdmin && (
              <button
                type="button"
                onClick={() => go("admin-planner")}
                style={{ padding: "7px 12px", borderRadius: 999, border: `1px solid ${P.deep}`, cursor: "pointer", background: route === "admin-planner" ? P.deep : "#FFF0F6", color: route === "admin-planner" ? P.white : P.deep, fontWeight: 700, fontSize: 13 }}
              >
                Sổ lịch Admin
              </button>
            )}
            <button type="button" onClick={() => go(auth ? "portal" : "login")} style={{ ...btnSub, padding: "7px 13px", borderRadius: 999, fontSize: 13 }}>{auth ? "Học viên" : "Đăng nhập"}</button>
          </nav>
        </div>
      </header>

      <main style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 20px 64px", display: "grid", gap: 22 }}>
        {route === "home" && (
          <>
            <section style={{ ...card, textAlign: "center" }}>
              <h1 style={{ margin: "0 0 10px", fontFamily: '"Playfair Display", serif', fontSize: "clamp(30px,5vw,44px)" }}>Chinh phục tiếng Trung cùng Lylia</h1>
              <p style={{ color: P.soft, margin: "0 auto 18px", maxWidth: 640 }}>Lộ trình HSK1–HSK4 rõ ràng, số buổi mặc định theo khóa, ghép nhóm & chờ học thử (đủ 5 người mở 1 buổi).</p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <button type="button" onClick={() => go("schedule")} style={btnMain}>Xem lịch học & ghép nhóm</button>
                <button type="button" onClick={() => go("courses")} style={btnSub}>Khám phá khóa học</button>
              </div>
            </section>
            {renderScheduleSection()}
          </>
        )}

        {route === "schedule" && renderScheduleSection()}

        {route === "admin-planner" && renderAdminPlannerPage()}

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
            <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", marginBottom: 12 }}>
              {avatarOk && (
                <img
                  src="/lylia-avatar.jpg"
                  alt="Gia sư Lylia"
                  onError={() => setAvatarOk(false)}
                  style={{ width: 92, height: 92, objectFit: "cover", borderRadius: "50%", border: `2px solid ${P.pink}` }}
                />
              )}
              <div>
                <h1 style={{ margin: "0 0 6px", fontFamily: '"Playfair Display", serif' }}>Giới thiệu gia sư</h1>
                <p style={{ color: P.soft, margin: 0 }}>LYLIA CHINESE · Đồng hành từ HSK1 đến HSK4</p>
              </div>
            </div>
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

              <div style={{ display: "grid", gap: 8, padding: 12, borderRadius: 14, border: `1px solid ${P.border}`, background: "#FFF8FB" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                  <strong style={{ fontSize: 13 }}>Chọn ca học theo lịch trang chủ (tối đa 3 ca/tuần)</strong>
                  <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                    <span style={{ fontSize: 12, color: P.deep, fontWeight: 600 }}>Đã chọn: {selectedCourseShiftIds.length}/3 ca</span>
                    {courseShiftHistory.length > 0 && (
                      <button
                        type="button"
                        onClick={undoCourseShift}
                        style={{ padding: "4px 10px", borderRadius: 999, border: `1px solid ${P.border}`, background: P.white, color: P.ink, fontSize: 12, cursor: "pointer" }}
                      >
                        Hoàn tác
                      </button>
                    )}
                    {selectedCourseShiftIds.length > 0 && (
                      <button
                        type="button"
                        onClick={clearCourseShifts}
                        style={{ padding: "4px 10px", borderRadius: 999, border: `1px solid ${P.pink}`, background: P.white, color: P.ink, fontSize: 12, cursor: "pointer" }}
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
