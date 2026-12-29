import { PhoneInquiry } from "@/components/phone-inquiry";
import { SLOGAN } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#e7e5e4]">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 md:flex-row md:items-end md:justify-between md:px-10">
        <div>
          <p className="font-display text-2xl tracking-[0.16em]">ONGYEOT</p>
          <p className="mt-2 text-sm text-[#4b5563]">온곁그룹</p>
          <address className="mt-6 space-y-3 text-sm not-italic">
            <p className="text-[#111827]">대표 강에버</p>
            <p className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-3">
              <span className="text-[#4b5563]">공식 이메일</span>
              <a
                href="mailto:ongyeot.official@gmail.com"
                className="break-all text-[#111827] underline decoration-[#e7e5e4] underline-offset-4 hover:decoration-[#d97706]"
              >
                ongyeot.official@gmail.com
              </a>
            </p>
            <PhoneInquiry />
            <p className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-3">
              <span className="text-[#4b5563]">온다름 공식 인스타그램</span>
              <a
                href="https://instagram.com/ondareum.official"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#111827] underline decoration-[#e7e5e4] underline-offset-4 hover:decoration-[#d97706]"
              >
                @ondareum.official
                <span className="sr-only"> 새 창에서 열림</span>
              </a>
            </p>
          </address>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-[#4b5563]">{SLOGAN}</p>
      </div>
    </footer>
  );
}
