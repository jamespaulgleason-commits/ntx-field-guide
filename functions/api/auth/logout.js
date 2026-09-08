// functions/api/auth/logout.js
//
// Route: POST /api/auth/logout
//
// Deletes the session row (server-side revocation, not just clearing the
// cookie client-side -- the two are different: clearing only the cookie
// would leave the session valid if the token leaked elsewhere).

import { getCookie } from "../../_lib/cookies.js";

export async function onRequestPost(context) {
  const { request, env } = context;
  const sessionToken = getCookie(request, "session");

  if (sessionToken) {
    await env.DB.prepare(`DELETE FROM sessions WHERE token = ?`).bind(sessionToken).run();
  }

  const headers = new Headers({ "Content-Type": "application/json" });
  headers.append("Set-Cookie", "session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0");

  return new Response(JSON.stringify({ ok: true }), { headers });
}
