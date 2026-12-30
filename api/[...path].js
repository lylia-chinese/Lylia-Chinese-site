import crypto from "crypto";

const SUPABASE_URL =
  process.env.SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  "https://sbuiezdkmvayorxyekij.supabase.co";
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
  if (!SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Thiếu SUPABASE_SERVICE_ROLE_KEY trên Vercel.");
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      ...(prefer ? { Prefer: prefer } : {}),
    },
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
  if (!token || !SUPABASE_ANON_KEY) return null;

  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) return null;
  const user = await res.json().catch(() => null);
  const email = (user?.email || "").toLowerCase();
  if (!email) return null;
  if (ADMIN_EMAIL && email !== ADMIN_EMAIL) return null;
  return user;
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

    // 1. GET /api/shifts
    if (req.method === "GET" && route === "shifts") {
      const shifts = await sbRest("shifts?order=day_of_week.asc,start_time.asc");
      return json(res, 200, { shifts: shifts || [] });
    }

    // 2. PATCH /api/shifts/:id (Admin)
    if (req.method === "PATCH" && parts[0] === "shifts" && parts[1]) {
      const admin = await verifyAdmin(req);
      if (!admin) return json(res, 401, { error: "Bạn chưa đăng nhập quản trị viên." });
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

    // 3. GET /api/waitlist
    if (req.method === "GET" && route === "waitlist") {
      const items = await sbRest("waitlist?order=created_at.desc");
      return json(res, 200, { waitlist: items || [] });
    }

    // 4. POST /api/waitlist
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

    // 5. POST /api/trial-waitlist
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

    // 6. POST /api/admin/trial-waitlist/reset (Admin)
    if (req.method === "POST" && route === "admin/trial-waitlist/reset") {
      const admin = await verifyAdmin(req);
      if (!admin) return json(res, 401, { error: "Không có quyền admin." });
      const body = await readBody(req);
      await sbRest(
        `trial_waitlist?shift_id=eq.${encodeURIComponent(body.shift_id)}&status=eq.waiting`,
        { method: "PATCH", body: { status: "scheduled" } }
      );
      return json(res, 200, { ok: true });
    }

    // 7. POST /api/registrations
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

    // 8. POST /api/student/access
    if (req.method === "POST" && route === "student/access") {
      const body = await readBody(req);
      const email = String(body.email || "").trim().toLowerCase();
      const code = String(body.code || "").trim().toUpperCase();
      if (!email && !code) {
        return json(res, 400, { authorized: false, error: "Nhập email hoặc mã học viên." });
      }
      const filter = email
        ? `student_access?email=eq.${encodeURIComponent(email)}&active=eq.true`
        : `student_access?code=eq.${encodeURIComponent(code)}&active=eq.true`;
      const rows = await sbRest(filter);
      const row = rows?.[0];
      if (!row) {
        return json(res, 403, {
          authorized: false,
          error: "Email hoặc mã học viên chưa được cấp quyền.",
        });
      }
      if (code && row.code && row.code.toUpperCase() !== code) {
        return json(res, 403, { authorized: false, error: "Mã học viên không khớp." });
      }
      const token = signStudentToken({
        email: row.email,
        courseId: row.course_id,
        deckId: row.deck_id,
        exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
      });
      return json(res, 200, {
        authorized: true,
        email: row.email,
        code: row.code || code,
        courseId: row.course_id,
        deckId: row.deck_id,
        token,
      });
    }

    // 9. GET / POST / DELETE /api/admin/student-access
    if (route === "admin/student-access" || parts.slice(0, 2).join("/") === "admin/student-access") {
      const admin = await verifyAdmin(req);
      if (!admin) return json(res, 401, { error: "Không có quyền admin." });

      if (req.method === "GET") {
        const rows = await sbRest("student_access?active=eq.true&order=updated_at.desc");
        const items = (rows || []).map((r) => ({
          email: r.email,
          code: r.code,
          courseId: r.course_id,
          deckId: r.deck_id,
          addedAt: r.added_at,
        }));
        return json(res, 200, { items });
      }

      if (req.method === "POST") {
        const body = await readBody(req);
        const email = String(body.email || "").trim().toLowerCase();
        if (!email) return json(res, 400, { error: "Thiếu email học viên." });
        const item = {
          email,
          code: String(body.code || "").trim().toUpperCase(),
          course_id: String(body.courseId || "hsk1"),
          deck_id: String(body.deckId || "ALL"),
          added_at: String(body.addedAt || new Date().toLocaleDateString("vi-VN")),
          active: true,
          updated_at: new Date().toISOString(),
        };
        await sbRest("student_access?on_conflict=email", {
          method: "POST",
          prefer: "resolution=merge-duplicates,return=representation",
          body: item,
        });
        return json(res, 200, {
          ok: true,
          item: {
            email: item.email,
            code: item.code,
            courseId: item.course_id,
            deckId: item.deck_id,
            addedAt: item.added_at,
          },
        });
      }

      if (req.method === "DELETE" && parts[2]) {
        const target = decodeURIComponent(parts[2]).trim().toLowerCase();
        await sbRest(`student_access?email=eq.${encodeURIComponent(target)}`, {
          method: "DELETE",
        });
        return json(res, 200, { ok: true });
      }
    }

    // 10. GET / POST / DELETE /api/admin/tuition
    if (route === "admin/tuition" || parts.slice(0, 2).join("/") === "admin/tuition") {
      const admin = await verifyAdmin(req);
      if (!admin) return json(res, 401, { error: "Không có quyền admin." });

      if (req.method === "GET") {
        const rows = await sbRest("tuition_records?order=created_at.desc");
        const items = (rows || []).map((r) => ({
          id: r.id,
          studentName: r.student_name,
          phone: r.phone,
          subject: r.subject,
          planType: r.plan_type,
          totalFee: Number(r.total_fee || 0),
          paidAmount: Number(r.paid_amount || 0),
          sessionsDone: Number(r.sessions_done || 0),
          sessionsTotal: Number(r.sessions_total || 15),
          sessionsPerWeek: Number(r.sessions_per_week || 2),
          feePerSession: Number(r.fee_per_session || 0),
          cycleLabel: r.cycle_label,
          note: r.note,
          updatedAt: r.updated_at,
        }));
        return json(res, 200, { items });
      }

      if (req.method === "POST") {
        const r = await readBody(req);
        const row = {
          id: String(r.id || `HV-${Date.now().toString().slice(-5)}`),
          student_name: String(r.studentName || "").trim(),
          phone: String(r.phone || "").trim(),
          subject: String(r.subject || "HSK 1"),
          plan_type: String(r.planType || "two_installments"),
          total_fee: Number(r.totalFee || 0),
          paid_amount: Number(r.paidAmount || 0),
          sessions_done: Number(r.sessionsDone || 0),
          sessions_total: Number(r.sessionsTotal || 15),
          sessions_per_week: Number(r.sessionsPerWeek || 2),
          fee_per_session: Number(r.feePerSession || 0),
          cycle_label: String(r.cycleLabel || ""),
          note: String(r.note || ""),
          updated_at: String(r.updatedAt || new Date().toLocaleDateString("vi-VN")),
        };
        await sbRest("tuition_records?on_conflict=id", {
          method: "POST",
          prefer: "resolution=merge-duplicates,return=representation",
          body: row,
        });
        return json(res, 200, { ok: true, id: row.id });
      }

      if (req.method === "DELETE" && parts[2]) {
        await sbRest(`tuition_records?id=eq.${encodeURIComponent(parts[2])}`, {
          method: "DELETE",
        });
        return json(res, 200, { ok: true });
      }
    }

    // 11. PUT /api/admin/planner
    if (req.method === "PUT" && route === "admin/planner") {
      const admin = await verifyAdmin(req);
      if (!admin) return json(res, 401, { error: "Không có quyền admin." });
      const body = await readBody(req);
      if (!body.key) return json(res, 400, { error: "Thiếu key ô lịch." });
      await sbRest("planner_cells?on_conflict=cell_key", {
        method: "POST",
        prefer: "resolution=merge-duplicates,return=representation",
        body: {
          cell_key: String(body.key),
          entry: body.entry || {},
          updated_at: new Date().toISOString(),
        },
      });
      return json(res, 200, { ok: true });
    }

    return json(res, 404, { error: "Endpoint không tồn tại." });
  } catch (err) {
    return json(res, err?.status || 500, {
      ok: false,
      error: err?.message || "Lỗi máy chủ nội bộ.",
    });
  }
}
