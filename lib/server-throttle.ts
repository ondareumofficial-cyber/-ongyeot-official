import { remainingThrottleMs } from "./throttle";

export type ThrottleStore = Map<string, number>;

export function createThrottleStore(): ThrottleStore {
  return new Map();
}

/** Process-wide IP window. Fluid instances do not share this map. */
const serverStore = createThrottleStore();

export function getServerThrottleStore(): ThrottleStore {
  return serverStore;
}

export function consumeThrottle(
  key: string,
  now: number,
  store: ThrottleStore = serverStore,
): { ok: true } | { ok: false; retryAfterMs: number } {
  const wait = remainingThrottleMs(now, store.get(key) ?? null);
  if (wait > 0) {
    return { ok: false, retryAfterMs: wait };
  }
  store.set(key, now);
  if (store.size > 5000) {
    for (const [entryKey, at] of store) {
      if (now - at > 60_000) {
        store.delete(entryKey);
      }
    }
  }
  return { ok: true };
}

export function clientAddress(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}
