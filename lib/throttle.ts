export const THROTTLE_MS = 10_000;
export const THROTTLE_STORAGE_KEY = "ongyeot.meet.lastSubmitAt:v1";

export type KeyValueStorage = Pick<Storage, "getItem" | "setItem">;

export function remainingThrottleMs(
  now: number,
  lastSubmitAt: number | null,
  windowMs: number = THROTTLE_MS,
): number {
  if (lastSubmitAt === null || !Number.isFinite(lastSubmitAt)) {
    return 0;
  }
  return Math.max(0, lastSubmitAt + windowMs - now);
}

export function remainingThrottleSeconds(remainingMs: number): number {
  if (remainingMs <= 0) {
    return 0;
  }
  return Math.ceil(remainingMs / 1000);
}

export function throttleMessage(remainingMs: number): string {
  return `${remainingThrottleSeconds(remainingMs)}초 후에 다시 보낼 수 있습니다.`;
}

export function readLastSubmitAt(storage: KeyValueStorage): number | null {
  try {
    const raw = storage.getItem(THROTTLE_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function writeLastSubmitAt(storage: KeyValueStorage, at: number): void {
  storage.setItem(THROTTLE_STORAGE_KEY, String(at));
}

export function createMemoryStorage(): KeyValueStorage & {
  snapshot: () => string | null;
} {
  const values = new Map<string, string>();
  return {
    getItem(key) {
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      values.set(key, value);
    },
    snapshot() {
      return values.get(THROTTLE_STORAGE_KEY) ?? null;
    },
  };
}
