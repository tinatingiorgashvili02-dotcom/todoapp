// In-memory limiter. Counts live in this server process only, so they reset
// on restart and are not shared between several servers.
export function createRateLimiter({ maxRequests, windowMs, banMs, now = Date.now }) {
  const clients = new Map();
  let nextCleanup = 0;

  function removeExpired(time) {
    if (time < nextCleanup) return;
    nextCleanup = time + windowMs;
    for (const [key, client] of clients) {
      const lastRequest = client.requests.at(-1) ?? 0;
      if (client.bannedUntil <= time && lastRequest <= time - windowMs) clients.delete(key);
    }
  }

  return function check(key) {
    const time = now();
    removeExpired(time);

    const client = clients.get(key) ?? { requests: [], bannedUntil: 0 };
    clients.set(key, client);

    if (client.bannedUntil > time) {
      return { allowed: false, retryAfterMs: client.bannedUntil - time };
    }

    client.requests = client.requests.filter((t) => t > time - windowMs);
    if (client.requests.length >= maxRequests) {
      client.requests = [];
      client.bannedUntil = time + banMs;
      return { allowed: false, retryAfterMs: banMs };
    }

    client.requests.push(time);
    return { allowed: true, retryAfterMs: 0 };
  };
}
