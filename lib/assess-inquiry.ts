import { FAILURE_MESSAGE, REVIEW_MESSAGE } from "./constants";
import { consumeThrottle, type ThrottleStore } from "./server-throttle";
import { stripUnsafe } from "./sanitize";
import { throttleMessage } from "./throttle";
import {
  validateMeeting,
  type FieldErrors,
  type MeetingInput,
  type ValidMeeting,
} from "./validation";

export type AssessOptions = {
  now?: Date;
  throttleKey: string;
  store: ThrottleStore;
};

export type AssessResult =
  | { ok: true; data: ValidMeeting }
  | {
      ok: false;
      status: 400 | 429;
      body: { ok: false; message: string; fieldErrors?: FieldErrors };
    };

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function assessInquiryRequest(
  raw: unknown,
  options: AssessOptions,
): AssessResult {
  if (!isRecord(raw)) {
    return {
      ok: false,
      status: 400,
      body: { ok: false, message: FAILURE_MESSAGE },
    };
  }

  if (stripUnsafe(readString(raw.og_hp)).trim() !== "") {
    return {
      ok: false,
      status: 400,
      body: { ok: false, message: FAILURE_MESSAGE },
    };
  }

  const input: MeetingInput = {
    ownerName: readString(raw.ownerName),
    phone: readString(raw.phone),
    organization: readString(raw.organization),
    message: readString(raw.message),
    meetDate: readString(raw.meetDate),
    meetTime: readString(raw.meetTime),
  };

  const now = options.now ?? new Date();
  const validated = validateMeeting(input, now);
  if (!validated.ok) {
    return {
      ok: false,
      status: 400,
      body: {
        ok: false,
        message: REVIEW_MESSAGE,
        fieldErrors: validated.fieldErrors,
      },
    };
  }

  const throttle = consumeThrottle(options.throttleKey, now.getTime(), options.store);
  if (!throttle.ok) {
    return {
      ok: false,
      status: 429,
      body: { ok: false, message: throttleMessage(throttle.retryAfterMs) },
    };
  }

  return { ok: true, data: validated.data };
}
