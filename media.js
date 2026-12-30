// Local selection until the public Media Feed is available.
const archive = [
  {
    title: "InterBWM 2 Highlights | Benchwarmers 4-3 Benchcoolers",
    url: "https://www.youtube.com/watch?v=wXNQajN6-5U",
    section: "Inside BWM",
    featured: "Yes",
    match_date: "",
    opponent: "",
  },
  {
    title: "Three Tracks",
    url: "https://www.youtube.com/watch?v=trAzhPmlPOo",
    section: "BWM TV",
    featured: "No",
    match_date: "",
    opponent: "",
  },
  {
    title: "BWM B take the W | Benchwamers A 3-5 Benchwarmers B",
    url: "https://www.youtube.com/watch?v=3OvdjWa3utQ",
    section: "Inside BWM",
    featured: "Yes",
    match_date: "",
    opponent: "",
  },
  {
    title: "Match Highlights | Benchwarmers 1-2 All Over The Place",
    url: "https://www.youtube.com/watch?v=8UI_poPzmXE",
    section: "BWM TV",
    featured: "Yes",
    match_date: "",
    opponent: "",
  },
  {
    title: "FABULOUS FIVE | Benchwarmers 5-3 Spaniards",
    url: "https://www.youtube.com/watch?v=nLC_j-ksd0Q",
    section: "BWM TV",
    featured: "Yes",
    match_date: "2024-10-27",
    opponent: "Spaniards FC",
  },
  {
    title: "GOALS GALORE! | Benchwarmers 14-4 Wariseen Warriors",
    url: "https://www.youtube.com/watch?v=5zNO9ZIzdfk",
    section: "BWM TV",
    featured: "Yes",
    match_date: "2024-10-13",
    opponent: "Wariseen Warriors FC",
  },
  {
    title: "Benchwarmers vs Amigoz | Extended Highlights | 18 June 2024",
    url: "https://www.youtube.com/watch?v=ZxDkvxBf0Zo",
    section: "BWM TV",
    featured: "Yes",
    match_date: "2024-06-18",
    opponent: "Amigoz FC",
  },
];

function videoId(url) {
  const u = new URL(url);
  const host = u.hostname.replace(/^www\.|^m\./, "");
  const id =
    host === "youtu.be"
      ? u.pathname.slice(1)
      : host === "youtube.com"
        ? u.searchParams.get("v") ||
          u.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)?.[1]
        : "";
  return /^[\w-]{11}$/.test(id || "") ? id : "";
}

function mediaCard(item) {
  const id = videoId(item.url);
  const title = esc(item.title);
  const host = esc(new URL(item.url).hostname.replace(/^www\./, ""));
  return `<a class="film" href="${esc(item.url)}" data-film="${id}" target="_blank" rel="noopener">
    <div>${id ? `<span class="cover-label">${esc(item.opponent || item.section || "BWM TV")}</span><img loading="lazy" data-fallback="crest.svg" alt="" src="https://i.ytimg.com/vi/${id}/hqdefault.jpg"><i aria-hidden="true"></i>` : `<span>${host} ↗</span>`}</div>
    <small>${esc(item.section || "Inside BWM")}</small><strong>${title}</strong></a>`;
}

function tvLibrary() {
  return ["BWM TV", "Inside BWM"]
    .map((section) => {
      const list = data.media.filter(
        (r) => (r.section === "BWM TV" ? "BWM TV" : "Inside BWM") === section,
      );
      return list.length
        ? `<section class="tv"><h2>${section}</h2><div class="films">${list.map(mediaCard).join("")}</div></section>`
        : "";
    })
    .join("");
}

function latestMedia() {
  const items = data.media.filter((r) => /^yes$/i.test(r.featured));
  if (!items.length) return "";
  return `<section class="tv"><div class="row"><h2>Latest from BWM</h2>
    <div class="tv-controls"><button aria-label="Previous feature" data-step="-1">←</button>
    <button aria-label="Next feature" data-step="1">→</button></div></div>
    <div class="films reel">${items.map(mediaCard).join("")}</div>
    <a class="more" href="#media">All media &amp; highlights ↗</a></section>`;
}

function matchVideo(m) {
  const item = data.media.find(
    (r) =>
      r.match_date === m.date && r.opponent === m.opponent && videoId(r.url),
  );
  return item
    ? `<a class="watch" href="${esc(item.url)}" target="_blank" rel="noopener" data-film="${videoId(item.url)}">▶ Watch highlights</a>`
    : "";
}

const cinema = document.querySelector("#cinema");
cinema.onclose = () => cinema.replaceChildren();
window.addEventListener("hashchange", () => cinema.close());
document.addEventListener("click", (e) => {
  const step = e.target.closest("[data-step]");
  if (step) {
    const reel = step.closest(".tv").querySelector(".reel");
    const delta = Number(step.dataset.step);
    const width = reel.children[0].offsetWidth + 20;
    const max = reel.scrollWidth - reel.clientWidth;
    const left =
      delta > 0 && reel.scrollLeft >= max - 2
        ? 0
        : delta < 0 && reel.scrollLeft < 2
          ? max
          : reel.scrollLeft + delta * width;
    reel.scrollTo({
      left,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  const link = e.target.closest("a[data-film]");
  const id = link?.dataset.film;
  if (!id || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  cinema.innerHTML = `<form method="dialog" class="row"><a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Open on YouTube ↗</a><button aria-label="Close video">×</button></form>
    <iframe title="BWM TV video" src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  cinema.showModal();
});
