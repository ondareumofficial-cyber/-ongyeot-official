import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";

export default function NotFound() {
  return (
    <>
      <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-5">
        <p className="kicker">ONGYEOT</p>
        <h1 className="mt-4 text-3xl font-medium tracking-tight">페이지를 찾지 못했습니다.</h1>
        <p className="mt-4 text-[#4b5563]">주소가 바뀌었거나, 없는 경로입니다.</p>
        <Link href="/#home" className="mt-8 inline-flex w-fit border border-[#111827] px-5 py-3 text-sm">
          홈으로
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
