// functions/api/auth/me.js
//
// Route: GET /api/auth/me
//
// Phase 2 checkpoint endpoint: proves the session cookie set by verify.js
// is readable and resolves back to a real user row. Returns whether the
// caller is logged in and, if so, basic account info. Does not gate
// anything -- content gating is Phase 4.

import { getCookie } from "../../_lib/cookies.js";

export async function onRequestGet(context) {
  const { request, env } = context;
  const sessionToken = getCookie(request, "session");

  if (!sessionToken) {
    return new Response(JSON.stringify({ loggedIn: false }), {
      headers: { "Content-Type": "application/json" }
    });
  }

  const session = await env.DB.prepare(
    `SELECT s.expires_at, s.last_verified_at, u.email, u.subscription_status
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token = ?`
  ).bind(sessionToken).first();

  if (!session || new Date(session.expires_at) < new Date()) {
    return new Response(JSON.stringify({ loggedIn: false }), {
      headers: { "Content-Type": "application/json" }
    });
  }

  return new Response(JSON.stringify({
    loggedIn: true,
    email: session.email,
    subscriptionStatus: session.subscription_status,
    lastVerifiedAt: session.last_verified_at
  }), {
    headers: { "Content-Type": "application/json" }
  });
}
