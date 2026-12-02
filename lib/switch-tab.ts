import { markActiveTab } from "./active-tab";
import type { TabId } from "./constants";

export type ScrollBehaviorMode = "auto" | "smooth";

export type TabSwitchPlan = {
  pushUrl: string | null;
  mark: TabId;
  scroll:
    | { kind: "element"; id: string; behavior: ScrollBehaviorMode }
    | { kind: "top"; behavior: ScrollBehaviorMode };
};

export function tabSwitchPlan(input: {
  id: TabId;
  hash: string;
  pathname: string;
  search: string;
  anchorId?: string;
  anchorExists: boolean;
  reducedMotion: boolean;
}): TabSwitchPlan {
  const behavior: ScrollBehaviorMode = input.reducedMotion ? "auto" : "smooth";
  const nextHash = `#${input.id}`;
  const pushUrl =
    input.hash === nextHash ? null : `${input.pathname}${input.search}${nextHash}`;
  if (input.anchorId && input.anchorExists) {
    return {
      pushUrl,
      mark: input.id,
      scroll: { kind: "element", id: input.anchorId, behavior },
    };
  }
  return { pushUrl, mark: input.id, scroll: { kind: "top", behavior } };
}

/** Same path the header tabs use, with an optional in-page case anchor. */
export function switchTab(id: TabId, anchorId?: string) {
  if (typeof window === "undefined") {
    return;
  }
  const anchor = anchorId ? document.getElementById(anchorId) : null;
  const plan = tabSwitchPlan({
    id,
    hash: window.location.hash,
    pathname: window.location.pathname,
    search: window.location.search,
    anchorId,
    anchorExists: anchor !== null,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  });
  if (plan.pushUrl) {
    window.history.pushState(null, "", plan.pushUrl);
  }
  markActiveTab(plan.mark);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
  if (plan.scroll.kind === "element" && anchor) {
    anchor.scrollIntoView({ behavior: plan.scroll.behavior, block: "start" });
    return;
  }
  window.scrollTo({ top: 0, behavior: plan.scroll.behavior });
}
