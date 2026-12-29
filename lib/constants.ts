import { isRealCalendarDate, isWeekendInSeoul } from "./dates";

export const BRAND_KO = "온곁그룹";
export const BRAND_EN = "ONGYEOT GROUP";

export const SLOGAN = "현장의 곁을 지키는 기술과 비즈니스를 만듭니다.";

export const OFFICIAL_SITE_URL = "https://ondareum.kr";
export const ARCHIVE_SITE_URL = "https://archive.ondareum.kr";
export const SENIOR_PET_URL = "https://gyeoteon.ongyeot.kr";
export const LIVE_DEMO_URL = "https://demo.ondareum.kr";

export const APPS_SCRIPT_URL_DEFAULT =
  "https://script.google.com/macros/s/AKfycbxU5lLimgT29TudXhRYYYtUvy0Mz01H2vdSpvssjMaOOLNlYQno2vCNv6AdRx5k0qB2/exec";

export const MAX_FIELD_LENGTH = 300;

export const STORE_PREFIX = "[온곁 미팅] ";
export const CATEGORY_LABEL = "온곁그룹 미팅·제휴";
export const CATEGORY_SEPARATOR = " | ";

export const SUCCESS_MESSAGE =
  "미팅 요청이 접수되었습니다. 확인 후 연락드리겠습니다.";

export const FAILURE_MESSAGE =
  "요청을 전달하지 못했습니다. 입력하신 내용은 그대로 두었으니 잠시 후 다시 시도해 주세요.";

export const REVIEW_MESSAGE = "입력 내용을 확인해 주세요.";

export const LENGTH_MESSAGE = "300자 이내로 입력해 주세요.";

export const TABS = [
  { id: "home", label: "Home" },
  { id: "work", label: "Work" },
  { id: "skill", label: "Skill" },
  { id: "meet", label: "Meet" },
] as const;

export type TabId = (typeof TABS)[number]["id"];

export const WEEKDAY_MEET_SLOTS = [
  { hour: "16", label: "오후 4시" },
  { hour: "17", label: "오후 5시" },
  { hour: "18", label: "오후 6시" },
  { hour: "19", label: "오후 7시" },
  { hour: "20", label: "오후 8시" },
  { hour: "21", label: "오후 9시" },
  { hour: "22", label: "오후 10시" },
  { hour: "23", label: "오후 11시" },
  { hour: "24", label: "24:00" },
] as const;

export const WEEKEND_MEET_SLOTS = [
  { hour: "10", label: "오전 10시" },
  { hour: "11", label: "오전 11시" },
  { hour: "12", label: "낮 12시" },
  { hour: "13", label: "오후 1시" },
  { hour: "14", label: "오후 2시" },
  { hour: "15", label: "오후 3시" },
  { hour: "16", label: "오후 4시" },
  { hour: "17", label: "오후 5시" },
  { hour: "18", label: "오후 6시" },
  { hour: "19", label: "오후 7시" },
  { hour: "20", label: "오후 8시" },
  { hour: "21", label: "오후 9시" },
  { hour: "22", label: "오후 10시" },
  { hour: "23", label: "오후 11시" },
  { hour: "24", label: "24:00" },
] as const;

export type MeetHour = (typeof WEEKEND_MEET_SLOTS)[number]["hour"];

export const WEEKDAY_SLOT_MESSAGE =
  "평일에는 오후 4시부터 24:00까지 선택해 주세요.";

export const WEEKEND_SLOT_MESSAGE =
  "주말에는 오전 10시부터 24:00까지 선택해 주세요.";

export const UNKNOWN_SLOT_MESSAGE = "선택할 수 없는 시간입니다.";

export const MEET_HOURS_NOTE =
  "평일은 오후 4시~24시, 주말은 오전 10시~24시까지 미팅 및 온라인 상담이 가능하며, 현장 미팅 일정에 따라 당일 변동 상황이 생길 수 있어 접수 후 일정을 최종 확정해 드립니다.";

export const WORK_BADGES = [
  "응답 속도 3초 이내",
  "세팅 시간 10분",
  "관리자 CSV 실시간 추출",
] as const;

export const ARCHIVE_BADGES = [
  "어르신 친화 고대비 UI",
  "기기 내 로컬 보안 정리표",
  "가족 안심 인계 가이드",
] as const;

export const SENIOR_PET_BADGES = [
  "노령견·노령묘 방문 돌봄",
  "퇴원 후 회복 케어",
  "보호자·수의사 기록 공유",
] as const;

export const SKILLS = [
  {
    index: "01",
    title: "① 현장 밀착형 B2B AI 자동화 파이프라인 설계",
    body: "응대, 예약, 기록처럼 현장에서 이미 돌아가는 흐름을 먼저 듣고, 그 순서에 맞는 자동화 파이프라인을 설계합니다. 업종의 말과 운영 시간을 거스르지 않는 구조를 지향합니다.",
  },
  {
    index: "02",
    title: "② 맞춤형 B2B 관리자 대시보드(UI/UX) 구축",
    body: "원장님과 운영자가 하루의 문의를 한 화면에서 확인하고, 필요한 기록만 바로 다룰 수 있는 관리 화면을 만듭니다.",
  },
  {
    index: "03",
    title: "③ 업체별 데이터 격리 및 보안 아키텍처",
    body: "업체마다 데이터가 섞이지 않도록 경계를 나누고, 운영에 필요한 범위 안에서만 접근하도록 구조를 설계합니다.",
  },
] as const;

export function isTabId(value: string): value is TabId {
  return TABS.some((tab) => tab.id === value);
}

export function isMeetHour(value: string): value is MeetHour {
  return WEEKEND_MEET_SLOTS.some((slot) => slot.hour === value);
}

export function meetSlotLabel(hour: string): string | null {
  return (
    WEEKEND_MEET_SLOTS.find((slot) => slot.hour === hour)?.label ??
    WEEKDAY_MEET_SLOTS.find((slot) => slot.hour === hour)?.label ??
    null
  );
}

export function slotsForDate(isoDate: string) {
  if (!isRealCalendarDate(isoDate)) {
    return [];
  }
  return isWeekendInSeoul(isoDate) ? WEEKEND_MEET_SLOTS : WEEKDAY_MEET_SLOTS;
}

export function isSlotOpenOnDate(isoDate: string, hour: string): boolean {
  return slotsForDate(isoDate).some((slot) => slot.hour === hour);
}
