import { ExternalLink } from "@/components/external-link";
import { FieldCards } from "@/components/field-cards";
import { ARCHIVE_SITE_URL, OFFICIAL_SITE_URL, SENIOR_PET_URL, SLOGAN } from "@/lib/constants";

export function HomeSection() {
  return (
    <section id="home" role="tabpanel" aria-labelledby="tab-home" className="tab-panel">
      <p className="kicker">Company Builder</p>
      <h1 className="mt-6 max-w-4xl text-balance text-[clamp(1.85rem,4.4vw,3.35rem)] font-medium leading-[1.35] tracking-tight">
        {SLOGAN}
      </h1>
      <div className="mt-12 grid gap-12 md:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.7fr)] md:gap-16">
        <div className="max-w-2xl space-y-6 text-[#374151]">
          <p>
            온곁그룹은 로컬 클리닉과 병원, 소상공인, 1인 스튜디오의 현장 문제를 AI와 자동화로 푸는 컴퍼니 빌더입니다.
          </p>
          <p>
            거창한 약속 대신, 전화를 받지 못하는 진료 시간, 예약이 흩어지는 마감 전, 원장님이 직접 펼쳐 봐야 하는 기록처럼 구체적인 장면부터 봅니다. 그 곁에 남는 기술과, 그 기술로 성립하는 비즈니스를 만듭니다.
          </p>
        </div>
        <div className="border-t border-[#e7e5e4] pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-10">
          <p className="kicker">Field</p>
          <FieldCards />
        </div>
      </div>

      <div className="mt-20 space-y-6">
        <article className="border border-[#e7e5e4] px-6 py-10 md:px-10 md:py-12">
          <p className="kicker">Core Project</p>
          <p className="mt-6 text-4xl font-medium leading-none tracking-tight">01</p>
          <h2 className="mt-5 text-2xl font-medium tracking-tight md:text-3xl">
            온다름 AI 실장 (ONDAREUM)
          </h2>
          <p className="mt-5 max-w-2xl text-[#374151]">
            병원과 매장이 문을 닫은 시간에도 응대가 끊기지 않도록, 현장의 문의와 예약을 정리하는 온곁그룹의 핵심 프로젝트입니다.
          </p>
          <div className="mt-8">
            <ExternalLink href={OFFICIAL_SITE_URL}>공식 사이트</ExternalLink>
          </div>
        </article>
        <article className="border border-[#e7e5e4] px-6 py-10 md:px-10 md:py-12">
          <p className="text-4xl font-medium leading-none tracking-tight">02</p>
          <h2 className="mt-5 text-2xl font-medium tracking-tight md:text-3xl">
            온다름 아카이브 (ONDAREUM ARCHIVE)
          </h2>
          <p className="mt-5 max-w-2xl text-[#374151]">
            1인 가구와 시니어가 생전 중요 기록과 구독·자산 위치를 미리 정리해 두는 온곁그룹의 웰다잉 안심 정리 플랫폼입니다. 소중한 사람의 내일이 당황스럽지 않도록 당부도 함께 남깁니다.
          </p>
          <div className="mt-8">
            <ExternalLink href={ARCHIVE_SITE_URL}>공식 사이트</ExternalLink>
          </div>
        </article>
        <article className="border border-[#e7e5e4] px-6 py-10 md:px-10 md:py-12">
          <p className="text-4xl font-medium leading-none tracking-tight">03</p>
          <h2 className="mt-5 text-2xl font-medium tracking-tight md:text-3xl">
            곁에온 시니어펫 (GYEOTEON SENIOR PET)
          </h2>
          <p className="mt-5 max-w-2xl text-[#374151]">
            퇴원 후 집으로 돌아온 노령 반려동물의 가장 안전한 회복 시간, 곁에온 시니어펫이 함께합니다.
          </p>
          <div className="mt-8">
            <ExternalLink href={SENIOR_PET_URL}>공식 사이트</ExternalLink>
          </div>
        </article>
      </div>
    </section>
  );
}
