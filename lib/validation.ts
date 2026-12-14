import {
  LENGTH_MESSAGE,
  MAX_FIELD_LENGTH,
  UNKNOWN_SLOT_MESSAGE,
  WEEKDAY_SLOT_MESSAGE,
  WEEKEND_SLOT_MESSAGE,
  isMeetHour,
  isSlotOpenOnDate,
  type MeetHour,
} from "./constants";
import { isMeetDateAllowed, isRealCalendarDate, isWeekendInSeoul } from "./dates";
import { stripUnsafe } from "./sanitize";

export type MeetingInput = {
  ownerName: string;
  phone: string;
  organization: string;
  message: string;
  meetDate: string;
  meetTime: string;
};

export type ValidMeeting = {
  ownerName: string;
  phone: string;
  organization: string;
  message: string;
  meetDate: string;
  meetTime: MeetHour;
};

export type MeetingField = keyof MeetingInput;

export type FieldErrors = Partial<Record<MeetingField, string>>;

export type ValidationResult =
  | { ok: true; data: ValidMeeting }
  | { ok: false; fieldErrors: FieldErrors };

export function normalizeKoreanPhone(raw: string): string {
  const compact = raw.trim().replace(/[\s\-().]/g, "");

  if (compact.startsWith("+82")) {
    const rest = compact.slice(3).replace(/\D/g, "");
    return rest.startsWith("0") ? rest : `0${rest}`;
  }

  const digits = compact.replace(/\D/g, "");

  if (digits.startsWith("82") && digits.length >= 11 && digits.length <= 13) {
    const rest = digits.slice(2);
    return rest.startsWith("0") ? rest : `0${rest}`;
  }

  return digits;
}

export function isKoreanPhone(raw: string): boolean {
  const digits = normalizeKoreanPhone(raw);

  if (!/^\d+$/.test(digits)) {
    return false;
  }

  return (
    /^010\d{8}$/.test(digits) ||
    /^01[16789]\d{7,8}$/.test(digits) ||
    /^02\d{7,8}$/.test(digits) ||
    /^0(?:3[1-3]|4[1-4]|5[1-5]|6[1-4])\d{7,8}$/.test(digits) ||
    /^070\d{8}$/.test(digits) ||
    /^050\d{8,9}$/.test(digits) ||
    /^080\d{7,8}$/.test(digits) ||
    /^1[568]\d{6}$/.test(digits)
  );
}

function checkText(
  value: string,
  emptyMessage: string,
): { ok: true; value: string } | { ok: false; message: string } {
  const trimmed = stripUnsafe(value).trim();

  if (trimmed.length === 0) {
    return { ok: false, message: emptyMessage };
  }

  if (trimmed.length > MAX_FIELD_LENGTH) {
    return { ok: false, message: LENGTH_MESSAGE };
  }

  return { ok: true, value: trimmed };
}

export function validateMeeting(
  input: MeetingInput,
  now: Date = new Date(),
): ValidationResult {
  const fieldErrors: FieldErrors = {};

  const ownerName = checkText(input.ownerName, "성함을 입력해 주세요.");
  if (!ownerName.ok) {
    fieldErrors.ownerName = ownerName.message;
  }

  const phoneText = checkText(input.phone, "연락처를 입력해 주세요.");
  if (!phoneText.ok) {
    fieldErrors.phone = phoneText.message;
  } else if (!isKoreanPhone(phoneText.value)) {
    fieldErrors.phone =
      "올바른 한국 전화번호 형식으로 입력해 주세요. (예: 010-1234-5678)";
  }

  const organization = checkText(input.organization, "소속을 입력해 주세요.");
  if (!organization.ok) {
    fieldErrors.organization = organization.message;
  }

  const message = checkText(input.message, "문의내용을 입력해 주세요.");
  if (!message.ok) {
    fieldErrors.message = message.message;
  }

  const meetDate = stripUnsafe(input.meetDate).trim();
  if (meetDate.length === 0) {
    fieldErrors.meetDate = "날짜를 선택해 주세요.";
  } else if (meetDate.length > MAX_FIELD_LENGTH) {
    fieldErrors.meetDate = LENGTH_MESSAGE;
  } else if (!isRealCalendarDate(meetDate)) {
    fieldErrors.meetDate = "올바른 날짜를 선택해 주세요.";
  } else if (!isMeetDateAllowed(meetDate, now)) {
    fieldErrors.meetDate = "지난 날짜는 선택할 수 없습니다.";
  }

  const meetTime = stripUnsafe(input.meetTime).trim();
  let slot: MeetHour | null = null;
  if (meetTime.length === 0) {
    fieldErrors.meetTime = "시간을 선택해 주세요.";
  } else if (!isMeetHour(meetTime)) {
    fieldErrors.meetTime = UNKNOWN_SLOT_MESSAGE;
  } else if (!isRealCalendarDate(meetDate)) {
    fieldErrors.meetTime = "날짜를 먼저 선택해 주세요.";
  } else if (!isSlotOpenOnDate(meetDate, meetTime)) {
    fieldErrors.meetTime = isWeekendInSeoul(meetDate)
      ? WEEKEND_SLOT_MESSAGE
      : WEEKDAY_SLOT_MESSAGE;
  } else {
    slot = meetTime;
  }

  if (
    !ownerName.ok ||
    !phoneText.ok ||
    !organization.ok ||
    !message.ok ||
    fieldErrors.phone ||
    fieldErrors.meetDate ||
    fieldErrors.meetTime ||
    slot === null
  ) {
    return { ok: false, fieldErrors };
  }

  return {
    ok: true,
    data: {
      ownerName: ownerName.value,
      phone: phoneText.value,
      organization: organization.value,
      message: message.value,
      meetDate,
      meetTime: slot,
    },
  };
}
