// Stepping through a recording: buttons, scrubber, arrow keys and space to play.
export function player(root, length, draw, start = 0) {
  let at = Math.max(0, Math.min(length - 1, start));
  let timer = null;
  const bar = document.createElement("div");
  bar.className = "player";
  bar.innerHTML = `<button data-go="-1" aria-label="Step back">‹</button><button data-play aria-label="Play">▶</button><button data-go="1" aria-label="Step forward">›</button>
    <input type="range" min="0" max="${length - 1}" aria-label="Step"><span></span>`;
  root.append(bar);
  const range = bar.querySelector("input");
  const go = (n) => {
    at = Math.max(0, Math.min(length - 1, n));
    range.value = at;
    bar.querySelector("span").textContent = `step ${at + 1} of ${length}`;
    draw(at);
  };
  const stop = () => {
    clearInterval(timer);
    timer = null;
    bar.querySelector("[data-play]").textContent = "▶";
  };
  const play = () => {
    if (timer) return stop();
    if (at === length - 1) go(0);
    bar.querySelector("[data-play]").textContent = "❚❚";
    timer = setInterval(() => (at === length - 1 ? stop() : go(at + 1)), 700);
  };
  bar.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.go) {
      stop();
      go(at + Number(b.dataset.go));
    } else play();
  });
  range.addEventListener("input", () => {
    stop();
    go(Number(range.value));
  });
  addEventListener("keydown", (e) => {
    if (e.target === range && e.key.startsWith("Arrow")) return;
    if (e.key === "ArrowRight") go(at + 1);
    else if (e.key === "ArrowLeft") go(at - 1);
    else if (e.key === " ") play();
    else return;
    e.preventDefault();
  });
  go(at);
  return go;
}
