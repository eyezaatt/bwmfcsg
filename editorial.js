// Only add approved portraits. Keys must match public display names.
// Flickr source, face centre (%) and frame width relative to the photo (%).
const portraits = {
  Radhi: ["https://live.staticflickr.com/65535/53944310075_3394424d79_b.jpg", 67.50, 26.88, 30.00],
  Ilham: ["https://live.staticflickr.com/65535/55566631100_9a706b7066_b.jpg", 38.33, 49.38, 47.50],
  Fian: ["https://live.staticflickr.com/65535/55435449104_07313a32d8_b.jpg", 52.92, 36.88, 41.25],
  Rayhan: ["https://live.staticflickr.com/65535/55511215444_026bdf2ca8_b.jpg", 31.67, 38.75, 25.83],
  Jonathan: ["https://live.staticflickr.com/65535/55511060601_363b82b05d_b.jpg", 58.75, 36.25, 27.08],
  Aniq: ["https://live.staticflickr.com/65535/55334920853_6a544a73a7_b.jpg", 44.17, 37.50, 29.17],
  Matthew: ["https://live.staticflickr.com/65535/55333839497_71f155fb1d_b.jpg", 55.83, 38.12, 40.83],
};
const albums = [
  ["BWM vs Blue Jay Team 89", "27 Dec 2026", "72177720337758104"],
  ["BWM vs Cobra Kai FC", "13 Dec 2026", "72177720337522004"],
  ["BWM vs Turtles FC", "1 Aug 2026", "72177720334941656"],
  ["BWM vs Dominatrix", "25 Jul 2026", "72177720334858573"],
  ["BWM vs Osveta United", "14 Jun 2026", "72177720334202826"],
];
const flickr = "https://www.flickr.com/photos/194965600@N06/";
const photos = [
  {
    id: "55704786187",
    src: "https://live.staticflickr.com/65535/55704786187_d0a63ae821_b.jpg",
    alt: "Two Benchwarmers players in purple walking together",
  },
  {
    id: "55704786262",
    src: "https://live.staticflickr.com/65535/55704786262_c4b58e0ab2_b.jpg",
    alt: "BWM player wearing sunglasses before the Cobra Kai match",
  },
  {
    id: "55730630710",
    src: "https://live.staticflickr.com/65535/55730630710_c22427cb48_b.jpg",
    alt: "A player in purple on the pitch against Blue Jay Team 89",
  },
  {
    id: "55729245272",
    src: "https://live.staticflickr.com/65535/55729245272_46752fb91c_b.jpg",
    alt: "Benchwarmers player smiling on the pitch",
  },
  {
    id: "55705965474",
    src: "https://live.staticflickr.com/65535/55705965474_c90a33b944_b.jpg",
    alt: "Player tying his boots before the match",
  },
  {
    id: "55730216676",
    src: "https://live.staticflickr.com/65535/55730216676_ac4ca3bcb8_b.jpg",
    alt: "Benchwarmers player standing near the centre circle",
  },
];
function photo(index, fallback, cls = "") {
  const item = photos[index];
  return item
    ? `<a class="photo ${cls}" href="${flickr}${item.id}/"><img data-fallback="${fallback || "pitch.webp"}" src="${item.src}" alt="${esc(item.alt)}"><small>© Izzat Razali · Flickr ↗</small></a>`
    : `<div class="photo ${cls}"><img src="${fallback}" alt=""></div>`;
}
function portrait(name) {
  const custom = data.squad.find((r) => r.player === name)?.photo;
  const entry = Object.hasOwn(portraits, name) && portraits[name];
  if (!custom && entry) {
    const [url, x, y, width] = entry;
    return `<span class="portrait frame" style="--zoom:${10000 / width}%;--x:-${x}%;--y:-${y}%"><img data-fallback="crest.svg" loading="lazy" src="${url}" alt=""></span>`;
  }
  const src = custom;
  if (!src || !/^(https:\/\/|players\/)/.test(src)) return "";
  return `<img class="portrait" data-fallback="crest.svg" loading="lazy" src="${esc(src)}" alt="${esc(name)}">`;
}
function squadView() {
  const players = data.squad.length
    ? data.squad
    : Object.keys(portraits).map((player) => ({ player }));
  const gallery = photos.map((_, i) => photo(i)).join("");
  return (
    (players.length
      ? '<div class="players">' +
        players
          .map(
            (r) =>
              `<article data-entry="${esc(r.player)}">${portrait(r.player) || '<img class="portrait placeholder" src="crest.svg" alt="">'}<strong>${esc(r.player)}</strong>${esc(r.position)}</article>`,
          )
          .join("") +
        "</div>"
      : "") +
    (gallery
      ? '<h2>Matchday photos</h2><div class="gallery">' + gallery + "</div>"
      : !players.length
        ? albumView()
        : "")
  );
}
function albumView() {
  return (
    "<h2>Match galleries</h2><p>Photography by Izzat Razali</p>" +
    albums
      .map(
        ([name, day, id]) =>
          `<a class="album row" href="${flickr}albums/${id}/"><strong>${name}</strong><small>${day} ↗</small></a>`,
      )
      .join("")
  );
}
function features(results, upcoming) {
  const m = results[0],
    next = upcoming[0];
  return `<div class="features"><section>${photo(1, "ball.webp")}<a class="story" href="#results"><small>Latest result</small>${m ? `Benchwarmers FC ${m.for}–${m.against} ${esc(m.opponent)}` : "Fixtures & Results"}</a></section>
 <section>${photo(2, "pitch.webp")}<a class="story" href="#squad"><small>In pictures</small>Inside the squad: Matchday photos</a></section>
 <aside>${row("<strong>Next fixture</strong>", `<a class="more" href="#upcoming">All fixtures ${arrow}</a>`)}${next ? match(next) : `<img src="crest.svg" alt=""><p>Next fixture to be announced</p>`}<a class="schedule" href="#fixtures">Fixtures & Results ${arrow}</a></aside></div>`;
}
function navigation(key) {
  const link = (k, label = routes[k]) =>
    `<a href="#${k}" ${k === key ? 'aria-current="page"' : ""}>${label}</a>`;
  return (
    link("home") +
    `<details><summary>Fixtures ${icon("chevron-down")}</summary><div>${link("fixtures", "All matches")}${link("upcoming")}${link("results")}</div></details>` +
    link("squad") +
    `<details><summary>Statistics ${icon("chevron-down")}</summary><div>${link("players")}${link("seasons")}${link("records")}</div></details>` +
    `<details><summary>Media ${icon("chevron-down")}</summary><div>${link("media")}<a href="${flickr}albums/">Flickr albums ↗</a></div></details>` +
    link("about")
  );
}
function searchSite() {
  const q = document.querySelector("#query").value.trim().toLowerCase();
  const matches = Object.entries(routes)
    .filter(([, v]) => v.toLowerCase().includes(q))
    .map(([k, v]) => [k, v]);
  if (q) {
    const names = new Map(data.players.map((r) => [r.player, r.format]));
    for (const [name, f] of names)
      if (name.toLowerCase().includes(q))
        matches.push(["players", name, f, name]);
    for (const r of data.squad)
      if (r.player.toLowerCase().includes(q))
        matches.push(["squad", r.player, "", r.player]);
    for (const m of data.matches)
      if (m.opponent.toLowerCase().includes(q))
        matches.push([
          "fixtures",
          m.opponent + " · " + date(m.date),
          m.format,
          m.opponent + "|" + m.date,
        ]);
  }
  document.querySelector("#hits").innerHTML =
    matches
      .map(
        ([key, name, f, target]) =>
          `<a href="#${key}" data-format="${esc(f)}" data-target="${esc(target)}">${esc(name)}</a>`,
      )
      .join("") || empty("No results found.");
}

page.addEventListener(
  "error",
  (e) => {
    const img = e.target;
    if (!img.matches("img[data-fallback]")) return;
    const fallback = img.dataset.fallback;
    delete img.dataset.fallback;
    img.alt = "";
    if (img.parentElement.matches(".frame")) {
      img.className = "portrait placeholder";
      img.parentElement.replaceWith(img);
    }
    img.src = fallback;
    if (img.closest("a.photo")) {
      const box = document.createElement("div");
      box.className = img.parentElement.className;
      img.parentElement.replaceWith(box);
      box.append(img);
    }
  },
  true,
);

function leadStory() {
  return `<section class="wrap lead">
 ${photo(0, "kit.webp", "lead-photo")}
 <a class="lead-copy" href="#media">
 <div>Club photography</div>
 <h1>Benchwarmers in 2026: Behind the scenes at December’s matches</h1>
 <div class="year-art" aria-hidden="true"><img src="crest.svg" alt=""><b>2026</b><em>In pictures</em></div>
 </a></section>`;
}
