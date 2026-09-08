// functions/api/auth/verify.js
//
// Route: GET /api/auth/verify?token=...
//
// Validates a magic-link token, marks it used, creates a session, sets an
// httpOnly session cookie, and redirects into the app. A token is valid
// exactly once -- reusing a link (an email client's "safety" link
// prefetch, or someone re-clicking an old email) fails deliberately.
//
// Scope note: this proves login works end to end. It does NOT yet check
// subscription_status before issuing a session -- anyone who can receive
// the email gets a valid session. Enforcing "must also be a paying
// subscriber" is Phase 4 (content gating), once Phase 3 (billing) exists to
// set that field in the first place.

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const token = url.searchParams.get("token");

  if (!token) {
    return new Response("Missing token.", { status: 400 });
  }

  const link = await env.DB.prepare(
    `SELECT token, email, expires_at, used_at FROM magic_links WHERE token = ?`
  ).bind(token).first();

  if (!link) {
    return new Response("This login link is invalid.", { status: 400 });
  }
  if (link.used_at) {
    return new Response("This login link has already been used. Request a new one.", { status: 400 });
  }
  if (new Date(link.expires_at) < new Date()) {
    return new Response("This login link has expired. Request a new one.", { status: 400 });
  }

  await env.DB.prepare(`UPDATE magic_links SET used_at = datetime('now') WHERE token = ?`)
    .bind(token).run();

  const user = await env.DB.prepare(`SELECT id FROM users WHERE email = ?`)
    .bind(link.email).first();
  if (!user) {
    return new Response("No account found for this email.", { status: 400 });
  }

  await env.DB.prepare(`UPDATE users SET last_login_at = datetime('now') WHERE id = ?`)
    .bind(user.id).run();

  // Two concatenated UUIDs (72 hex chars) -- plenty of entropy for a
  // session token, no extra library needed.
  const sessionToken = crypto.randomUUID() + crypto.randomUUID();
  const sessionExpires = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(); // 90-day hard cap

  await env.DB.prepare(
    `INSERT INTO sessions (token, user_id, expires_at, last_verified_at) VALUES (?, ?, ?, datetime('now'))`
  ).bind(sessionToken, user.id, sessionExpires).run();

  const headers = new Headers({ "Location": "/" });
  headers.append(
    "Set-Cookie",
    `session=${sessionToken}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${90 * 24 * 60 * 60}`
  );

  return new Response(null, { status: 302, headers });
}
