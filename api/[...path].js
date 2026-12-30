import crypto from "crypto";

const RAW_SUPABASE_URL =
  process.env.SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  "https://sbuiezdkmvayorxyekij.supabase.co";
const SUPABASE_URL = RAW_SUPABASE_URL.replace(/\/+$/, "").replace(/\/rest\/v1$/i, "");

const SUPABASE_ANON_KEY =
  process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const ADMIN_EMAIL = (process.env.SUPABASE_ADMIN_EMAIL || "").trim().toLowerCase();
const TOKEN_SECRET =
  process.env.STUDENT_AUTH_SECRET || SUPABASE_SERVICE_ROLE_KEY || "lylia-dev-secret";

function json(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

async function sbRest(path, { method = "GET", body, prefer } = {}) {
  const key = (SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY).trim();
  if (!key) {
    throw new Error("Thiếu SUPABASE_SERVICE_ROLE_KEY trên Vercel.");
  }

  const isJwt = key.startsWith("eyJ");
  const headers = {
    apikey: key,
    ...(isJwt ? { Authorization: `Bearer ${key}` } : {}),
    "Content-Type": "application/json",
    ...(prefer ? { Prefer: prefer } : {}),
  };

  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = text;
  }

  if (!res.ok) {
    const err = new Error(parsed?.message || `Supabase REST lỗi ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return parsed;
}

async function verifyAdmin(req) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) return { ok: false, error: "Thiếu token đăng nhập admin." };

  const apiKey = (SUPABASE_ANON_KEY || SUPABASE_SERVICE_ROLE_KEY).trim();
  if (!apiKey) {
    return { ok: false, error: "Thiếu VITE_SUPABASE_ANON_KEY trên Vercel." };
  }

  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: apiKey,
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    return { ok: false, error: "Token admin hết hạn hoặc không hợp lệ." };
  }

  const user = await res.json().catch(() => null);
  const email = (user?.email || "").toLowerCase();
  if (!email) return { ok: false, error: "Không đọc được email admin." };
  if (ADMIN_EMAIL && email !== ADMIN_EMAIL) {
    return {
      ok: false,
      error: `Email ${email} không khớp SUPABASE_ADMIN_EMAIL trên Vercel.`,
    };
  }
  return { ok: true, user };
}

function signStudentToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", TOKEN_SECRET).update(data).digest("base64url");
  return `${data}.${sig}`;
}

function parseSegments(req) {
  const url = new URL(req.url, "http://localhost");
  const parts = url.pathname
    .replace(/^\/api\/?/, "")
    .split("/")
    .filter(Boolean)
    .map(decodeURIComponent);
  return { parts, url };
}

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    return res.end();
  }

  try {
    const { parts } = parseSegments(req);
    const route = parts.join("/");

    if (req.method === "GET" && route === "shifts") {
      const shifts = await sbRest("shifts?order=day_of_week.asc,start_time.asc");
      return json(res, 200, { shifts: shifts || [] });
    }

    if (req.method === "PATCH" && parts[0] === "shifts" && parts[1]) {
      const admin = await verifyAdmin(req);
      if (!admin.ok) return json(res, 401, { error: admin.error });
      const body = await readBody(req);
      const status = body.status === "available" ? "available" : "booked";
      const rows = await sbRest(`shifts?id=eq.${encodeURIComponent(parts[1])}`, {
        method: "PATCH",
        prefer: "return=representation",
        body: {
          status,
          ...(body.day_of_week ? { day_of_week: Number(body.day_of_week) } : {}),
          updated_at: new Date().toISOString(),
        },
      });
      return json(res, 200, { ok: true, shift: rows?.[0] || null });
    }

    if (req.method === "GET" && route === "waitlist") {
      const items = await sbRest("waitlist?order=created_at.desc");
      return json(res, 200, { waitlist: items || [] });
    }

    if (req.method === "POST" && route === "waitlist") {
      const body = await readBody(req);
      if (!body.student_name || !body.phone || !body.shift_id) {
        return json(res, 400, { ok: false, error: "Thiếu họ tên, SĐT hoặc ca học." });
      }
      const item = {
        id: `WAIT-${Date.now().toString().slice(-6)}`,
        shift_id: String(body.shift_id),
        day_of_week: Number(body.day_of_week || 1),
        course_level: String(body.course_level || "HSK1"),
        class_type: "group",
        desired_sessions: Number(body.desired_sessions || 15),
        backup_shift_ids: Array.isArray(body.backup_shift_ids) ? body.backup_shift_ids : [],
        student_name: String(body.student_name).trim(),
        phone: String(body.phone).trim(),
        note: String(body.note || "").trim(),
        status: "waiting",
      };
      const rows = await sbRest("waitlist", {
        method: "POST",
        prefer: "return=representation",
        body: item,
      });
      return json(res, 200, { ok: true, item: rows?.[0] || item });
    }

    if (req.method === "POST" && route === "trial-waitlist") {
      const body = await readBody(req);
      if (!body.student_name || !body.phone || !body.shift_id) {
        return json(res, 400, { ok: false, error: "Thiếu họ tên, SĐT hoặc ca học thử." });
      }
      const existing = await sbRest(
        `trial_waitlist?shift_id=eq.${encodeURIComponent(body.shift_id)}&status=eq.waiting`
      );
      if ((existing || []).length >= 5) {
        return json(res, 409, { ok: false, error: "Ca học đã đủ 5/5 học viên chờ học thử." });
      }
      const item = {
        id: `TRIAL-${Date.now().toString().slice(-6)}`,
        shift_id: String(body.shift_id),
        day_of_week: Number(body.day_of_week || 1),
        course_level: String(body.course_level || "HSK1"),
        class_type: "trial",
        desired_sessions: Number(body.desired_sessions || 15),
        backup_shift_ids: Array.isArray(body.backup_shift_ids) ? body.backup_shift_ids : [],
        student_name: String(body.student_name).trim(),
        phone: String(body.phone).trim(),
        note: String(body.note || "").trim(),
        status: "waiting",
      };
      const rows = await sbRest("trial_waitlist", {
        method: "POST",
        prefer: "return=representation",
        body: item,
      });
      return json(res, 200, { ok: true, item: rows?.[0] || item });
    }

    if (req.method === "POST" && route === "admin/trial-waitlist/reset") {
      const admin = await verifyAdmin(req);
      if (!admin.ok) return json(res, 401, { error: admin.error });
      const body = await readBody(req);
      await sbRest(
        `trial_waitlist?shift_id=eq.${encodeURIComponent(body.shift_id)}&status=eq.waiting`,
        { method: "PATCH", body: { status: "scheduled" } }
      );
      return json(res, 200, { ok: true });
    }

    if (req.method === "POST" && route === "registrations") {
      const body = await readBody(req);
      if (!body.name || !body.phone || !body.courseId) {
        return json(res, 400, { ok: false, error: "Vui lòng nhập họ tên, SĐT và khóa học." });
      }
      const orderCode = String(body.orderCode || `LYLIA-${Date.now().toString().slice(-6)}`);
      await sbRest("registrations", {
        method: "POST",
        prefer: "return=representation",
        body: {
          order_code: orderCode,
          order_type: String(body.orderType || "Đăng ký khóa"),
          name: String(body.name).trim(),
          phone: String(body.phone).trim(),
          email: String(body.email || "").trim().toLowerCase(),
          level: String(body.level || ""),
          course_id: String(body.courseId),
          class_mode: String(body.classMode || "group"),
          selected_shift_ids: Array.isArray(body.selectedShiftIds) ? body.selectedShiftIds : [],
          total_fee: Number(body.totalFee || 0),
          note: String(body.note || "").trim(),
        },
      });
      return json(res, 200, { ok: true, orderCode });
    }

    if (req.method === "POST" && route === "student/access") {
      const body = await readBody(req);
