"use client";

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { HomeSection } from "@/components/home-section";
import { MeetSection } from "@/components/meet-section";
import { SkillSection } from "@/components/skill-section";
import { WorkSection } from "@/components/work-section";
import { SLOGAN, TABS, isTabId, type TabId } from "@/lib/constants";
import { markActiveTab } from "@/lib/active-tab";
import { syncLogoBar, tabIndexFromId } from "@/lib/logo-bar";
import { syncTabIndicator } from "@/lib/tab-indicator";

function readHash(): TabId {
  const id = window.location.hash.replace(/^#/, "");
  return isTabId(id) ? id : "home";
}

function subscribeToHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  window.addEventListener("popstate", callback);
  return () => {
    window.removeEventListener("hashchange", callback);
    window.removeEventListener("popstate", callback);
  };
}

function serverTab(): TabId {
  return "home";
}

export function SiteShell() {
  const tab = useSyncExternalStore(subscribeToHash, readHash, serverTab);
  const listRef = useRef<HTMLDivElement>(null);
  const logoTrackRef = useRef<HTMLDivElement>(null);
  const logoBarRef = useRef<HTMLSpanElement>(null);
  const indicatorReady = useRef(false);

  useLayoutEffect(() => {
    const active = readHash();
    markActiveTab(active);
    const list = listRef.current;
    if (list) {
      syncTabIndicator(list, active, indicatorReady.current);
      indicatorReady.current = true;
    }
    const track = logoTrackRef.current;
    const bar = logoBarRef.current;
    if (track && bar) {
      syncLogoBar(track, bar, tabIndexFromId(active));
    }
  }, [tab]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) {
      return;
    }
    const snap = () => syncTabIndicator(list, readHash(), false);
    const observer = new ResizeObserver(snap);
    observer.observe(list);
    list.querySelectorAll(".tab-label").forEach((node) => observer.observe(node));
    window.addEventListener("resize", snap);
    document.fonts?.addEventListener("loadingdone", snap);
    void document.fonts?.ready.then(snap);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", snap);
      document.fonts?.removeEventListener("loadingdone", snap);
    };
  }, []);

  useEffect(() => {
    const track = logoTrackRef.current;
    const bar = logoBarRef.current;
    if (!track || !bar) {
      return;
    }
    let frame = 0;
    const update = () => {
      syncLogoBar(track, bar, tabIndexFromId(readHash()));
    };
    const schedule = () => {
      if (frame !== 0) {
        return;
      }
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(track);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.fonts?.addEventListener("loadingdone", schedule);
    void document.fonts?.ready.then(update);
    return () => {
      if (frame !== 0) {
        window.cancelAnimationFrame(frame);
      }
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.fonts?.removeEventListener("loadingdone", schedule);
    };
  }, []);

  function selectTab(id: TabId) {
    const nextHash = `#${id}`;
    if (window.location.hash !== nextHash) {
      const nextUrl = `${window.location.pathname}${window.location.search}${nextHash}`;
      window.history.pushState(null, "", nextUrl);
    }
    markActiveTab(id);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  function onTabKeyDown(event: React.KeyboardEvent<HTMLAnchorElement>, index: number) {
    if (
      event.key !== "ArrowRight" &&
      event.key !== "ArrowLeft" &&
      event.key !== "Home" &&
      event.key !== "End"
    ) {
      return;
    }
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + TABS.length) % TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else {
      nextIndex = TABS.length - 1;
    }
    const next = TABS[nextIndex];
    selectTab(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  }

  return (
    <>
      <a className="skip-link" href="#content">
        본문으로 건너뛰기
      </a>
      <header className="sticky top-0 z-30">
        <div className="bg-[#111827] text-[#fafafa]">
          <div className="mx-auto flex max-w-6xl items-end justify-between gap-6 px-5 py-7 md:px-10 md:py-9">
            <div>
              <div className="inline-grid">
                <p className="font-display text-[1.9rem] leading-none tracking-[0.18em] md:text-[2.2rem]">
                  ONGYEOT
                </p>
                <div ref={logoTrackRef} className="relative mt-3 h-px">
                  <span
                    ref={logoBarRef}
                    className="absolute top-0 left-0 h-px w-8 bg-[#d97706] transition-all duration-500 ease-out motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </div>
              </div>
              <p className="mt-3 text-[0.68rem] tracking-[0.38em] text-[#d6d3d1]">GROUP</p>
            </div>
            <p className="pb-1 text-sm tracking-[0.16em]">온곁그룹</p>
          </div>
        </div>
        <div className="border-b border-[#e7e5e4] bg-[#fafafa]">
          <div
            ref={listRef}
            role="tablist"
            aria-label="온곁그룹"
            aria-orientation="horizontal"
            className="relative mx-auto flex max-w-6xl justify-between px-5 sm:justify-start sm:gap-12 md:px-10"
          >
            {TABS.map((item, index) => (
              <a
                key={item.id}
                id={`tab-${item.id}`}
                href={`#${item.id}`}
                role="tab"
                aria-selected={tab === item.id}
                aria-controls={item.id}
                tabIndex={tab === item.id ? 0 : -1}
                className="tab-link"
                onClick={(event) => {
                  event.preventDefault();
                  selectTab(item.id);
                }}
                onKeyDown={(event) => onTabKeyDown(event, index)}
              >
                <span className="tab-label">{item.label}</span>
              </a>
            ))}
            <span className="tab-indicator" aria-hidden="true" />
          </div>
        </div>
      </header>
      <main id="content" className="mx-auto min-h-[68vh] max-w-6xl px-5 py-16 md:px-10 md:py-24">
        <HomeSection />
        <WorkSection />
        <SkillSection />
        <MeetSection />
      </main>
      <footer className="border-t border-[#e7e5e4]">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 md:flex-row md:items-end md:justify-between md:px-10">
          <div>
            <p className="font-display text-2xl tracking-[0.16em]">ONGYEOT</p>
            <p className="mt-2 text-sm text-[#4b5563]">온곁그룹</p>
            <address className="mt-6 space-y-3 text-sm not-italic">
              <p className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-3">
                <span className="text-[#4b5563]">공식 이메일</span>
                <a
                  href="mailto:ongyeot.official@gmail.com"
                  className="break-all text-[#111827] underline decoration-[#e7e5e4] underline-offset-4 hover:decoration-[#d97706]"
                >
                  ongyeot.official@gmail.com
                </a>
              </p>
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
    </>
  );
}
