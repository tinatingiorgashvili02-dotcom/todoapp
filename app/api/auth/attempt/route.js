import { createRateLimiter } from "../../../../lib/rate-limiter.js";

const MINUTE = 60 * 1000;

// Kept on globalThis so reloading code in development doesn't reset the counts.
const checkLimit = (globalThis.signInLimiter ??= createRateLimiter({
  maxRequests: 5,
  windowMs: MINUTE,
  banMs: 15 * MINUTE,
}));

// The last address is the one added by the server or proxy closest to us.
// Earlier ones can be made up by the client.
function getClientIp(request) {
  return request.headers.get("x-forwarded-for")?.split(",").at(-1).trim() || "unknown";
}

// Stops other websites from using up a visitor's attempts.
function isSameOrigin(request) {
  try {
    return new URL(request.headers.get("origin")).host === request.headers.get("host");
  } catch {
    return false;
  }
}

// Sign-in and sign-up are the same Google button, so they share one limit.
export async function POST(request) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  const { allowed, retryAfterMs } = checkLimit(getClientIp(request));
  if (allowed) return Response.json({ ok: true });

  const retryAfter = Math.ceil(retryAfterMs / 1000);
  return Response.json(
    { error: "too_many_requests", retryAfter },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  );
}
