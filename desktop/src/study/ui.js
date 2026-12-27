// The small pieces every screen shares: icons, shortcut labels and the step scrubber.
export const mac = navigator.platform.startsWith("Mac");
export const KEY = { run: mac ? "⌘ ↵" : "Ctrl ↵", check: mac ? "⇧ ⌘ ↵" : "Ctrl ⇧ ↵", find: mac ? "⌘ K" : "Ctrl K" };

const PATHS = {
  today: `<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>`,
  review: `<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v4h-4"/>`,
  lab: `<path d="M9.500 3.500h5M10.500 3.500v5.500l-5 9a2 2 0 0 0 1.700 3h9.600a2 2 0 0 0 1.700-3l-5-9V3.500M8 15h8"/>`,
  search: `<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>`,
  run: `<path d="M8 5.5v13l10-6.5z"/>`,
  check: `<path d="M5 12.5l4.5 4.5L19 7.5"/>`,
  back: `<path d="M14.5 6l-6 6 6 6"/>`,
  forward: `<path d="M9.5 6l6 6-6 6"/>`,
  light: `<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>`,
  dark: `<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>`,
  system: `<rect x="3.5" y="5" width="17" height="11.5" rx="2"/><path d="M9 20h6"/>`,
};
export const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${PATHS[name]}</svg>`;

export const scrubber = (steps) => `<div class="player">
  <button class="nudge" data-step="-1" aria-label="Previous step">${icon("back")}</button>
  <button class="nudge" data-step="1" aria-label="Next step">${icon("forward")}</button>
  <div class="scrub" role="slider" tabindex="0" aria-label="Step" aria-valuemin="1" aria-valuemax="${steps}" aria-valuenow="1"><div class="track"><b></b></div></div>
  <span class="at"></span></div>`;

export function setScrub(root, at, steps) {
  const bar = root.querySelector(".scrub");
  bar.style.setProperty("--at", steps > 1 ? at / (steps - 1) : 1);
  bar.setAttribute("aria-valuenow", at + 1);
  root.querySelector(".player .at").textContent = `${at + 1} of ${steps}`;
}

export function dragScrub(bar, steps, seek) {
  const to = (e) => {
    const box = bar.getBoundingClientRect();
    seek(Math.round(((e.clientX - box.left) / box.width) * (steps - 1)));
  };
  bar.onpointerdown = (e) => {
    bar.setPointerCapture(e.pointerId);
    bar.onpointermove = to;
    to(e);
  };
  bar.onpointerup = bar.onpointercancel = () => (bar.onpointermove = null);
  bar.onkeydown = (e) => {
    if (e.key === "Home") seek(0);
    else if (e.key === "End") seek(steps - 1);
  };
}
