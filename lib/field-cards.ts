export const FIELD_CASE_ANCHOR = "case-ondareum";

export const FIELD_CARDS = [
  {
    id: "clinic",
    title: "로컬 클리닉과 병원",
    points: [
      {
        label: "부재중 응대",
        body: "진료 중에 받지 못한 문의도, 24시간 AI 상담과 예약 접수로 이어 받습니다.",
      },
      {
        label: "빈 시간 추천",
        body: "예약 현황을 보고, 비어 있는 진료 시간을 안내합니다.",
      },
      {
        label: "원장님 CRM",
        body: "재방문과 단골의 흐름을 원장님 화면에서 살펴봅니다.",
      },
    ],
  },
  {
    id: "shop",
    title: "가게를 지키는 소상공인",
    points: [
      {
        label: "부재중 응대",
        body: "자리를 비운 사이 문의도, 24시간 AI가 상담과 예약 접수를 맡습니다.",
      },
      {
        label: "빈 시간 추천",
        body: "예약 현황을 기준으로, 비어 있는 방문 시간을 제안합니다.",
      },
      {
        label: "원장님 CRM",
        body: "다시 찾는 손님과 단골을 운영자가 한곳에서 살펴봅니다.",
      },
    ],
  },
  {
    id: "studio",
    title: "혼자 운영하는 스튜디오",
    points: [
      {
        label: "부재중 응대",
        body: "수업과 작업 중에도, 24시간 AI가 상담과 예약 접수를 받습니다.",
      },
      {
        label: "빈 시간 추천",
        body: "잡힌 일정을 보고, 비어 있는 슬롯을 안내합니다.",
      },
      {
        label: "원장님 CRM",
        body: "재방문과 단골 예약을 혼자 보는 일정 안에서 정리합니다.",
      },
    ],
  },
] as const;

export type FieldCardId = (typeof FIELD_CARDS)[number]["id"];

export function isFieldCardId(value: string): value is FieldCardId {
  return FIELD_CARDS.some((card) => card.id === value);
}

/** One card open at a time. The open card closes when chosen again. */
export function toggleFieldCard(
  openId: FieldCardId | null,
  nextId: FieldCardId,
): FieldCardId | null {
  return openId === nextId ? null : nextId;
}

export function fieldCardPanelId(id: FieldCardId): string {
  return `field-${id}-panel`;
}

export function fieldCardButtonId(id: FieldCardId): string {
  return `field-${id}-button`;
}
