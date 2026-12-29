import { ExternalLink } from "@/components/external-link";
import {
  ARCHIVE_BADGES,
  ARCHIVE_SITE_URL,
  LIVE_DEMO_URL,
  OFFICIAL_SITE_URL,
  SENIOR_PET_BADGES,
  SENIOR_PET_URL,
  WORK_BADGES,
} from "@/lib/constants";

export function WorkSection() {
  return (
    <section id="work" role="tabpanel" aria-labelledby="tab-work" className="tab-panel">
      <div id="case-ondareum" className="scroll-mt-[8.5rem]">
        <p className="kicker">Selected Work</p>
        <p className="mt-6 text-4xl font-medium leading-none tracking-tight text-[#111827]">01</p>
        <h2 className="mt-6 max-w-4xl text-balance text-2xl font-medium leading-snug tracking-tight md:text-4xl">
          온다름 AI 실장 - 24시 병원/매장 자동 응대 및 원장님 전용 대시보드
        </h2>
        <p className="mt-6 max-w-2xl text-[#374151]">
          진료와 영업 중에 놓치는 응대, 하루가 끝나야 정리되는 기록을 한 흐름으로 잇습니다. 자동 응대는 현장에서 이어지고, 원장님은 자신의 대시보드에서 그 결과를 확인합니다.
        </p>
        <ul className="mt-10 flex flex-wrap gap-3">
          {WORK_BADGES.map((badge) => (
            <li key={badge} className="inline-flex items-center gap-2 border border-[#e7e5e4] px-3 py-2 text-sm text-[#111827]">
              <span className="h-1.5 w-1.5 bg-[#d97706]" aria-hidden="true" />
              {badge}
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ExternalLink href={OFFICIAL_SITE_URL}>공식 사이트</ExternalLink>
          <ExternalLink href={LIVE_DEMO_URL}>라이브 데모</ExternalLink>
        </div>
      </div>
      <div className="mt-20 border-t border-[#e7e5e4] pt-16">
        <p className="text-4xl font-medium leading-none tracking-tight text-[#111827]">02</p>
        <h2 className="mt-6 max-w-4xl text-balance text-2xl font-medium leading-snug tracking-tight md:text-4xl">
          온다름 아카이브 (ONDAREUM ARCHIVE) - 1인 가구·시니어의 생전 중요 기록과 웰다잉 안심 정리 플랫폼
        </h2>
        <p className="mt-6 max-w-2xl text-[#374151]">
          1인 가구와 시니어가 생전 중요 기록과 구독·자산 위치를 미리 정리해 두는 온곁그룹의 웰다잉 안심 정리 플랫폼입니다. 소중한 사람의 내일이 당황스럽지 않도록 당부도 함께 남깁니다.
        </p>
        <ul className="mt-10 flex flex-wrap gap-3">
          {ARCHIVE_BADGES.map((badge) => (
            <li key={badge} className="inline-flex items-center gap-2 border border-[#e7e5e4] px-3 py-2 text-sm text-[#111827]">
              <span className="h-1.5 w-1.5 bg-[#d97706]" aria-hidden="true" />
              {badge}
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <ExternalLink href={ARCHIVE_SITE_URL}>공식 사이트</ExternalLink>
        </div>
      </div>
      <div className="mt-20 border-t border-[#e7e5e4] pt-16">
        <p className="text-4xl font-medium leading-none tracking-tight text-[#111827]">03</p>
        <h2 className="mt-6 max-w-4xl text-balance text-2xl font-medium leading-snug tracking-tight md:text-4xl">
          곁에온 시니어펫 (GYEOTEON SENIOR PET) - 노령견·노령묘 전문 방문 케어 플랫폼
        </h2>
        <p className="mt-6 max-w-2xl text-[#374151]">
          퇴원 후 집으로 돌아온 노령 반려동물의 가장 안전한 회복 시간, 곁에온 시니어펫이 함께합니다.
        </p>
        <ul className="mt-10 flex flex-wrap gap-3">
          {SENIOR_PET_BADGES.map((badge) => (
            <li key={badge} className="inline-flex items-center gap-2 border border-[#e7e5e4] px-3 py-2 text-sm text-[#111827]">
              <span className="h-1.5 w-1.5 bg-[#d97706]" aria-hidden="true" />
              {badge}
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <ExternalLink href={SENIOR_PET_URL}>공식 사이트</ExternalLink>
        </div>
      </div>
    </section>
  );
}
