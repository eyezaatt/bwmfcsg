// Keep motion optional. The rendered document always contains the final values.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let lastRoute,
  reveals,
  rotation,
  paused = false;
const easeOut = "cubic-bezier(.2,.7,.25,1)";

function move(el, from, duration = 360, delay = 0) {
  if (!el || reduced.matches || !el.animate) return;
  el.animate([from, { opacity: 1, transform: "none" }], {
    duration,
    delay,
    easing: easeOut,
    fill: "backwards",
  });
}

function rankPositions() {
  return new Map(
    Array.from(page.querySelectorAll("li[data-entry]"), (el) => [
      el.dataset.entry,
      el.getBoundingClientRect().top,
    ]),
  );
}

function countUp(el) {
  const value = Number(el.textContent);
  if (!Number.isInteger(value) || value < 1) return;
  const start = performance.now();
  function frame(now) {
    if (!el.isConnected) return;
    const progress = reduced.matches
      ? 1
      : Math.min(1, Math.max(0, (now - start) / 580));
    el.textContent = Math.round(value * (1 - (1 - progress) ** 3));
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function animatePage(key, oldRanks) {
  const entered = key !== lastRoute;
  lastRoute = key;
  reveals?.disconnect();
  clearInterval(rotation);
  if (reduced.matches) return;
  if (entered) {
    move(page, { opacity: 0.3 }, 260);
    move(
      page.querySelector("h1"),
      { opacity: 0, transform: "translateY(16px)" },
      440,
    );
  }
  if (oldRanks?.size && !entered) {
    for (const el of page.querySelectorAll("li[data-entry]")) {
      const y = el.getBoundingClientRect().top;
      if (y < -100 || y > innerHeight) continue;
      const offset = oldRanks.get(el.dataset.entry) - y;
      if (offset === 0) continue;
      if (Math.abs(offset) < innerHeight)
        move(el, { opacity: 0.65, transform: `translateY(${offset}px)` }, 400);
      else move(el, { opacity: 0, transform: "translateY(12px)" });
    }
  }
  if (!("IntersectionObserver" in window)) return;
  reveals = new IntersectionObserver((entries, observer) => {
    let n = 0;
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !target.isConnected) continue;
      observer.unobserve(target);
      if (reduced.matches) continue;
      if (target.matches(".game")) {
        move(
          target,
          { opacity: 0, transform: "translateY(14px)" },
          360,
          Math.min(n++, 5) * 48,
        );
        target.querySelectorAll(".score b").forEach(countUp);
      } else if (target.matches("progress")) {
        move(target, { transform: "scaleX(0)" }, 750);
      } else if (target.matches(".photo")) {
        move(target, { opacity: 0.25, transform: "translateY(12px)" }, 500);
      } else countUp(target);
    }
  });
  page
    .querySelectorAll(
      ".game, [data-count], dl dd, .targets progress, .gallery .photo",
    )
    .forEach((el) => reveals.observe(el));
}

function carousel(lead, results) {
  function controls() {
    const button = lead.querySelector("[data-pause]");
    button.textContent = paused ? "▶" : "Ⅱ";
    button.setAttribute(
      "aria-label",
      paused ? "Play slideshow" : "Pause slideshow",
    );
    lead.classList.toggle("paused", paused);
  }
  function turn(direction, manual) {
    const focused = document.activeElement;
    slide += direction;
    lead.innerHTML = stories(results);
    controls();
    move(
      lead.querySelector(".lead-photo"),
      { opacity: 0.45, transform: `translateX(${direction * 5}%)` },
      620,
    );
    move(
      lead.querySelector(".lead-copy"),
      { opacity: 0.2, transform: `translateX(${direction * 18}px)` },
      460,
    );
    if (manual && focused?.dataset.turn)
      lead
        .querySelector(`[data-turn="${direction}"]`)
        .focus({ preventScroll: true });
  }
  controls();
  lead.onclick = (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    if (button.hasAttribute("data-pause")) {
      paused = !paused;
      controls();
    } else if (button.dataset.turn) {
      paused = true;
      turn(Number(button.dataset.turn), true);
    }
  };
  if (reduced.matches) return;
  rotation = setInterval(() => {
    if (
      paused ||
      document.hidden ||
      lead.matches(":hover") || lead.querySelector(":focus:not([data-pause])") ||
      document.querySelector("dialog[open]")
    )
      return;
    const rect = lead.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < innerHeight) turn(1, false);
  }, 8000);
}

reduced.addEventListener("change", () => {
  if (reduced.matches)
    page.getAnimations?.({ subtree: true }).forEach((a) => a.cancel());
  render();
});
