// functions/api/auth/request-link.js
//
// Route: POST /api/auth/request-link
// Body: { "email": "officer@example.com" }
//
// Creates (or reuses) a user row for the given email, issues a short-lived
// magic-link token, and emails a login link via Resend. Always responds
// with the same generic success message regardless of whether the email is
// new, existing, or was just rate-limited -- this is deliberate: it stops
// this endpoint being usable to check whether a given email has an account
// (email enumeration).
//
// Sends from the verified northtexasfieldguide.com domain. If this ever
// starts failing with a 403 referencing an unverified domain, check
// https://resend.com/domains -- the domain's verification can lapse if a
// DNS record gets changed or removed later.

function randomToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
}

function isValidEmail(email) {
  return typeof email === "string" && email.length <= 320 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }

  const email = (body.email || "").trim().toLowerCase();
  if (!isValidEmail(email)) {
    return new Response(JSON.stringify({ error: "Enter a valid email address" }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }

  // Cooldown: refuse to send another link to the same email within 60
  // seconds. Free-tier Resend is capped at 100 emails/day -- this is the
  // difference between "a user double-clicked the button" and "this
  // endpoint can be hammered by anyone to burn through the daily quota."
  const recent = await env.DB.prepare(
    `SELECT created_at FROM magic_links WHERE email = ? ORDER BY created_at DESC LIMIT 1`
  ).bind(email).first();
  if (recent) {
    // SQLite's datetime('now') returns "YYYY-MM-DD HH:MM:SS" (UTC, no
    // timezone marker). Normalize to ISO 8601 before parsing -- some JS
    // engines silently treat the bare format as local time instead of UTC.
    const recentMs = new Date(recent.created_at.replace(" ", "T") + "Z").getTime();
    if (Date.now() - recentMs < 60 * 1000) {
      return new Response(JSON.stringify({ ok: true, message: "Check your email for a login link." }), {
        headers: { "Content-Type": "application/json" }
      });
    }
  }

  // Ensure a user row exists for this email (no-op if it already does).
  await env.DB.prepare(
    `INSERT INTO users (id, email) VALUES (?, ?) ON CONFLICT(email) DO NOTHING`
  ).bind(crypto.randomUUID(), email).run();

  const token = randomToken();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

  await env.DB.prepare(
    `INSERT INTO magic_links (token, email, expires_at) VALUES (?, ?, ?)`
  ).bind(token, email, expiresAt).run();

  const origin = new URL(request.url).origin;
  const verifyUrl = `${origin}/api/auth/verify?token=${token}`;

  // Wrapped in try/catch deliberately: a network error talking to Resend
  // (an outage, a transient DNS blip) must not throw an unhandled exception
  // here -- the magic_links row was already written above, so the caller
  // still needs *some* response rather than a bare 500.
  try {
    const resendResp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: "North Texas Field Guide <login@northtexasfieldguide.com>",
        to: [email],
        subject: "Your North Texas Field Guide login link",
        html: `<p>Click the link below to log in. This link expires in 15 minutes and can only be used once.</p>
               <p><a href="${verifyUrl}">${verifyUrl}</a></p>
               <p>If you didn't request this, you can safely ignore this email.</p>`
      })
    });
    if (!resendResp.ok) {
      // Deliberately still return success to the caller -- don't leak
      // email-provider errors to whoever's hitting this endpoint. The
      // failure is logged server-side (visible via `wrangler pages
      // deployment tail`) for you to investigate.
      console.error("Resend send failed:", resendResp.status, await resendResp.text());
    }
  } catch (err) {
    console.error("Resend request threw:", err.message);
  }

  return new Response(JSON.stringify({ ok: true, message: "Check your email for a login link." }), {
    headers: { "Content-Type": "application/json" }
  });
}
