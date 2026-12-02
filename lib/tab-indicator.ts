/** Move the single tab underline to the measured label. Animation lives in CSS. */
export function syncTabIndicator(list: HTMLElement, tabId: string, animate: boolean) {
  const label = list.querySelector<HTMLElement>(`#tab-${tabId} .tab-label`);
  const indicator = list.querySelector<HTMLElement>(".tab-indicator");
  if (!label || !indicator) {
    return;
  }

  const listBox = list.getBoundingClientRect();
  const labelBox = label.getBoundingClientRect();
  const x = labelBox.left - listBox.left;
  const width = labelBox.width;

  if (!animate) {
    indicator.style.transition = "none";
  } else {
    indicator.style.removeProperty("transition");
  }

  indicator.style.width = `${width}px`;
  indicator.style.transform = `translateX(${x}px)`;

  if (!animate) {
    // Commit the unanimated position, then let the stylesheet transition later moves.
    void indicator.offsetWidth;
    indicator.style.removeProperty("transition");
  }

  indicator.dataset.placed = "1";
  document.documentElement.setAttribute("data-tab-indicator", "on");
}
