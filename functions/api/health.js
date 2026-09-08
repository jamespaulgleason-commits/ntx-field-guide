// functions/api/health.js
//
// Route: GET /api/health
//
// Phase 1 checkpoint only — not part of the real product surface. Confirms
// the D1 binding (env.DB) is wired correctly and the 0001_init_schema.sql
// migration actually applied. Safe to delete once Phase 2 (auth) ships and
// there's a real endpoint to smoke-test against instead.

export async function onRequestGet(context) {
  const { env } = context;

  try {
    const tables = await env.DB
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
      .all();

    const userCount = await env.DB
      .prepare("SELECT COUNT(*) AS count FROM users")
      .first();

    return new Response(
      JSON.stringify({
        ok: true,
        tables: tables.results.map(r => r.name),
        userCount: userCount.count
      }, null, 2),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: err.message }, null, 2),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
