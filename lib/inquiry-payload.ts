import {
  APPS_SCRIPT_URL_DEFAULT,
  CATEGORY_LABEL,
  CATEGORY_SEPARATOR,
  MAX_FIELD_LENGTH,
  STORE_PREFIX,
} from "./constants";
import type { ValidMeeting } from "./validation";

export type AgencyInquiryPayload = {
  type: "agency_inquiry";
  storeName: string;
  ownerName: string;
  phone: string;
  category: string;
  meetDate: string;
  submittedAt: string;
};

export function appsScriptUrl(): string {
  const configured = process.env.APPS_SCRIPT_URL?.trim();
  return configured || APPS_SCRIPT_URL_DEFAULT;
}

/**
 * The deployed script records type, storeName, ownerName, phone, category,
 * meetDate, and submittedAt. It has no message column, so the inquiry text is
 * appended to category after the fixed label and the whole value is capped
 * at 300 characters. The label stays at the front.
 */
export function buildStoreName(organization: string): string {
  const room = Math.max(0, MAX_FIELD_LENGTH - STORE_PREFIX.length);
  return `${STORE_PREFIX}${organization.slice(0, room)}`;
}

export function buildCategory(message: string): string {
  const prefix = `${CATEGORY_LABEL}${CATEGORY_SEPARATOR}`;
  const room = Math.max(0, MAX_FIELD_LENGTH - prefix.length);
  return `${prefix}${message.slice(0, room)}`;
}

export function buildMeetStamp(date: string, hour: string): string {
  // 24 stays on the selected date. It is the end of that day, not the next midnight.
  return `${date} ${hour}:00`;
}

export function buildAgencyInquiryPayload(
  data: ValidMeeting,
  submittedAt: string,
): AgencyInquiryPayload {
  return {
    type: "agency_inquiry",
    storeName: buildStoreName(data.organization),
    ownerName: data.ownerName,
    phone: data.phone,
    category: buildCategory(data.message),
    meetDate: buildMeetStamp(data.meetDate, data.meetTime),
    submittedAt,
  };
}
