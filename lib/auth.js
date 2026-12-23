import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { client, db } from "./db";
import { requireEnv } from "./env";
import { createRateLimiter } from "./rate-limiter";

const MINUTE = 60 * 1000;

// Kept on globalThis so reloading code in development doesn't reset the counts.
const checkLimit = (globalThis.signInLimiter ??= createRateLimiter({
  maxRequests: 5,
  windowMs: MINUTE,
  banMs: 15 * MINUTE,
}));

// The last address is the one added by the server or proxy closest to us.
// Earlier ones can be made up by the client.
function getClientIp(headers) {
  return headers.get("x-forwarded-for")?.split(",").at(-1).trim() || "unknown";
}

// Sign-in and sign-up are the same Google button, so they share one limit.
const limitSignIn = createAuthMiddleware(async (ctx) => {
  if (!ctx.path.startsWith("/sign-in") && !ctx.path.startsWith("/sign-up")) return;

  // Stops other websites from using up a visitor's attempts.
  if (ctx.headers?.get("origin") !== new URL(ctx.context.baseURL).origin) {
    throw new APIError("FORBIDDEN", { message: "Wrong origin" });
  }

  const { allowed, retryAfterMs } = checkLimit(getClientIp(ctx.headers));
  if (allowed) return;
  const retryAfter = Math.ceil(retryAfterMs / 1000);
  throw new APIError(
    "TOO_MANY_REQUESTS",
    { message: "Too many sign-in attempts", retryAfter },
    { "Retry-After": String(retryAfter) },
  );
});

export const auth = betterAuth({
  baseURL: requireEnv("BETTER_AUTH_URL"),
  secret: requireEnv("BETTER_AUTH_SECRET"),
  database: mongodbAdapter(db, { client }),
  socialProviders: {
    google: {
      clientId: requireEnv("GOOGLE_CLIENT_ID"),
      clientSecret: requireEnv("GOOGLE_CLIENT_SECRET"),
      prompt: "select_account",
    },
  },
  hooks: { before: limitSignIn },
  // Our own limiter above replaces the built-in one.
  rateLimit: { enabled: false },
  telemetry: { enabled: false },
});
