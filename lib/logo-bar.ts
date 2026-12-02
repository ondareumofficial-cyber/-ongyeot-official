import { TABS, type TabId } from "./constants";

/** HOME, WORK, SKILL, MEET. The last segment ends at 1 when that panel is fully scrolled. */
export const LOGO_BAR_SEGMENTS = TABS.length;

export function tabIndexFromId(id: TabId): number {
  const index = TABS.findIndex((tab) => tab.id === id);
  return index < 0 ? 0 : index;
}

export function scrollProgressWithin(
  scrollTop: number,
  scrollHeight: number,
  clientHeight: number,
): number {
  const maxScroll = scrollHeight - clientHeight;
  if (!(maxScroll > 0)) {
    return 0;
  }
  return clamp01(scrollTop / maxScroll);
}

/** p = (tabIndex + scrollProgress) / 4, clamped to [0, 1]. */
export function logoBarProgress(tabIndex: number, scrollProgress: number): number {
  const index = Math.min(Math.max(tabIndex, 0), LOGO_BAR_SEGMENTS - 1);
  return clamp01((index + clamp01(scrollProgress)) / LOGO_BAR_SEGMENTS);
}

/** Keep the bar inside the logo track. At p = 1 its right edge meets the track's right edge. */
export function logoBarOffset(progress: number, trackWidth: number, barWidth: number): number {
  const travel = Math.max(0, trackWidth - barWidth);
  return clamp01(progress) * travel;
}

export function syncLogoBar(track: HTMLElement, bar: HTMLElement, tabIndex: number) {
  const root = document.documentElement;
  const progress = logoBarProgress(
    tabIndex,
    scrollProgressWithin(window.scrollY, root.scrollHeight, root.clientHeight),
  );
  const x = logoBarOffset(progress, track.offsetWidth, bar.offsetWidth);
  bar.style.transform = `translateX(${x}px)`;
}

function clamp01(value: number): number {
  if (value < 0) {
    return 0;
  }
  if (value > 1) {
    return 1;
  }
  return value;
}
