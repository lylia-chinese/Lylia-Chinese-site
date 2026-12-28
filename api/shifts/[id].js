export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const apiKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !apiKey) {
    return res.status(500).json({ error: 'Missing Supabase environment variables' });
  }

  try {
    const url = new URL(`${supabaseUrl}/rest/v1/study_shifts`);
    url.searchParams.set(
      'select',
      'id,day_of_week,shift_name,start_time,end_time,status,updated_at'
    );
    url.searchParams.set('order', 'day_of_week.asc,start_time.asc');

    const response = await fetch(url.toString(), {
      headers: {
        apikey: apiKey,
        Authorization: `Bearer ${apiKey}`,
      },
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.message || data?.error || 'Failed to fetch shifts',
      });
    }

    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ shifts: data });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Unexpected error' });
  }
}
