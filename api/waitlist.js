export default async function handler(req, res) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !anonKey) {
    return res.status(500).json({ error: "Missing Supabase env vars" });
  }

  if (req.method === "GET") {
    const r = await fetch(
      `${supabaseUrl}/rest/v1/shift_waitlist_public?order=created_at.desc`,
      {
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${anonKey}`,
        },
      }
    );
    const data = await r.json().catch(() => []);
    if (!r.ok) return res.status(r.status).json({ error: "Load waitlist failed" });
    return res.status(200).json({ waitlist: data });
  }

  if (req.method === "POST") {
    if (!serviceKey) {
      return res.status(500).json({ error: "Missing SUPABASE_SERVICE_ROLE_KEY" });
    }
    const body = req.body || {};
    const shiftId = String(body.shift_id || "").trim();
    const dayOfWeek = Number(body.day_of_week || 1);
    const courseLevel = String(body.course_level || "HSK1").trim();
    const classType = body.class_type === "one" ? "one" : "group";
    const desiredSessions = Math.max(1, Math.min(200, Number(body.desired_sessions || 15)));
    const studentName = String(body.student_name || "").trim();
    const phone = String(body.phone || "").trim();
    const note = String(body.note || "").trim();
    const backupShiftIds = Array.isArray(body.backup_shift_ids)
      ? body.backup_shift_ids.map((x) => String(x))
      : [];

    if (!shiftId || !studentName || !phone) {
      return res.status(400).json({ error: "Thiếu thông tin bắt buộc" });
    }

    const suffix = Math.random().toString(36).slice(2, 5).toUpperCase();
    const studentAlias = `HV #${suffix}`;

    const r = await fetch(`${supabaseUrl}/rest/v1/shift_waitlist`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        shift_id: shiftId,
        day_of_week: dayOfWeek,
        course_level: courseLevel,
        class_type: classType,
        desired_sessions: desiredSessions,
        backup_shift_ids: backupShiftIds,
        student_alias: studentAlias,
        student_name: studentName,
        phone,
        note,
        status: "waiting",
      }),
    });

    const data = await r.json().catch(() => null);
    if (!r.ok) return res.status(r.status).json({ error: data?.message || "Save waitlist failed" });
    const row = Array.isArray(data) ? data[0] : data;
    return res.status(200).json({
      item: {
        id: row?.id,
        shift_id: row?.shift_id,
        day_of_week: row?.day_of_week,
        course_level: row?.course_level,
        class_type: row?.class_type,
        desired_sessions: row?.desired_sessions,
        student_alias: row?.student_alias,
        status: row?.status,
        created_at: row?.created_at,
      },
    });
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ error: "Method Not Allowed" });
}
