// functions/_lib/cookies.js
//
// Shared helper. Files/directories under functions/ prefixed with "_" are
// excluded from Cloudflare Pages' automatic route generation (same
// convention as the special _middleware.js file), so this is safe to import
// from route handlers without becoming an accidental public endpoint at
// /_lib/cookies.

export function getCookie(request, name) {
  const header = request.headers.get("Cookie") || "";
  const match = header.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? match[1] : null;
}
