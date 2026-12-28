export default async function handler(req, res) {
  if (req.method !== "PATCH") {
    res.setHeader("Allow", "PATCH");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();

  if (!supabaseUrl || !serviceKey || !anonKey) {
    return res.status(500).json({ error: "Missing Supabase env vars" });
  }

  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) {
    return res.status(401).json({ error: "Missing Bearer token" });
  }

  const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: anonKey,
    },
  });
  if (!userRes.ok) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }

  const user = await userRes.json();
  const userEmail = String(user?.email || "").toLowerCase();
  const role = user?.app_metadata?.role;
  const isAdmin = (adminEmail && userEmail === adminEmail) || role === "admin";
  if (!isAdmin) {
    return res.status(403).json({ error: "Forbidden: admin only" });
  }

  const { id } = req.query;
  const { status } = req.body || {};
  if (!id || !["available", "booked"].includes(status)) {
    return res.status(400).json({ error: "Invalid id or status" });
  }

  const patchRes = await fetch(
    `${supabaseUrl}/rest/v1/study_shifts?id=eq.${encodeURIComponent(String(id))}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        Prefer: "return=representation",
      },
      body: JSON.stringify({ status }),
    }
  );

  const data = await patchRes.json().catch(() => null);
  if (!patchRes.ok) {
    return res.status(patchRes.status).json({ error: data?.message || "Update failed" });
  }

  return res.status(200).json({ shift: Array.isArray(data) ? data[0] : data });
}
