import { isTabId, type TabId } from "./constants";

export function markActiveTab(id: TabId) {
  document.documentElement.setAttribute("data-tab", id);
}

export function readActiveTab(): TabId {
  const id = document.documentElement.getAttribute("data-tab") ?? "";
  return isTabId(id) ? id : "home";
}
