// Add new stories at the top. Keep published slugs stable for shared links.
const clubNews = [
  {
    slug: "happy-new-year-2027",
    published: "2027-01-01",
    title: "Happy 2027 from the Bench!",
    category: "New Year",
    cover: "news/55705965474.jpg",
    action: "news/55705965474.jpg",
    photo: "55705965474",
    alt: "A Benchwarmers player lacing up his boots at the side of the pitch",
    paragraphs: [
      "Who’s in for the first game of 2027?",
      "It’s a small question, but it’s how we get a team together. Someone sorts out a pitch. Someone brings the ball. Someone knows a keeper who might be free. And before long, we’re all standing on the touchline asking who’s got the bibs.",
      "To everyone who made time for Benchwarmers last year, thank you. That goes for the players who filled in at short notice, the teams who gave us a game, the people behind the camera and everyone who came down to watch.",
      "This June, BWM turns four. If you’ve been with us since 2023, we’re glad you’re still here. If you’re pulling on the shirt for the first time this year, save us a spot next to you on the bench.",
      "Happy New Year to you and your families. See you on the pitch!",
      "With love, Benchwarmers FC Singapore"
    ],
    related: { href: "#news/2026-recap", label: "Look back at 2026" }
  },
  {
    slug: "2026-recap",
    published: "2026-12-31",
    title: "2026 in review: A century of goals",
    category: "Year in review",
    cover: "news/55704786187.jpg",
    action: "news/55704786187.jpg",
    photo: "55704786187",
    alt: "Two Benchwarmers players walking off the pitch together in purple",
    paragraphs: [
      "We went into our December game against Cobra Kai FC on 97 goals for the year. Three more would take us to 100. As it turned out, we needed four to win.",
      "Afsal and Hafiz scored twice each at Bedok Green on 13 December. Aqil set up two, with Aart and Hamdhany providing the other assists. The 4–3 win took us to 101 goals across both formats, back at the same ground where we’d opened 2026 with a 5–0 win over Imperium FC.",
      "Nine of those 101 came in a single five-a-side game. On 26 April at Pasir Ris Sports Centre, Imran scored five as we beat Sengkang District FC 9–7. After defeats to Just Vibes FC and Brunch FC, we were back to winning ways.",
      "Then came a birthday and a few big hauls. Azimi scored four against Solace FC the day before BWM turned three. In July, Aryan went two better, scoring six in a 15–2 win over Pasir Ris Utd at North Vista.",
      "The clean sheets deserve a mention too. We followed a 14–0 win over Osveta Utd in September with an 8–0 win over OneTonMee FC in October. Two games, 22 goals and nothing conceded.",
      "One last look back takes us to 27 December and our game against Blue Jay Team 89. Izzat Razali was there with his camera. We’ll leave the last word on 2026 to the photos."
    ],
    related: { href: flickr + "albums/72177720337758104/", label: "View the Blue Jay Team 89 album" }
  },
  {
    slug: "aart-signs",
    published: "2026-12-31",
    title: "Goalkeeper Aart joins Benchwarmers FC",
    category: "New signing",
    cover: "players/aart/portrait.jpg",
    action: "players/aart/hero.jpg",
    alt: "Aart diving to make a save",
    paragraphs: [
      "Benchwarmers FC are delighted to welcome Aart to our goalkeeping squad.",
      "Aart joined the club on 29 December 2026. Look out for him between the posts in BWM colours.",
      "Welcome to the Bench, Aart!"
    ],
    player: "Aart"
  }
];

function newsIndex(home) {
  const heading = home ? '<h2>Club news</h2><a href="#news">All news →</a>' : '<h1>Club news</h1>';
  return `<section class="club-news"><div class="news-heading">${heading}</div>
    ${instagramArchive().slice(0, home ? 1 : undefined).map(item => `
    <a class="news-feature" href="${esc(item.href)}">
      <img loading="lazy" data-fallback="pitch.webp" src="${esc(item.image || "pitch.webp")}" alt="">
      <div><small>${esc(item.source==="BWM" ? item.label : item.topic)}${item.day ? " · "+date(item.day) : ""}</small><h${home?3:2}>${esc(item.title)}</h${home?3:2}>
      <span>Read story →</span></div>
    </a>`).join("")}</section>`;
}

function newsArticle(item) {
  return `<article class="news-story"><a href="#news">← Club news</a>
    <small>${esc(item.category)} · ${date(item.published)}</small><h1>${esc(item.title)}</h1>
    <img src="${item.action}" alt="${esc(item.alt)}">
    ${item.photo ? `<a href="${flickr}${item.photo}/">Photo © Izzat Razali</a>` : ""}
    ${item.paragraphs.map(p => `<p>${esc(p)}</p>`).join("")}
    ${item.related ? `<a class="more" href="${esc(item.related.href)}">${esc(item.related.label)} →</a>` : ""}
    ${item.player ? `<a class="more" href="#squad/${encodeURIComponent(item.player)}">Meet ${esc(item.player)} →</a>` : ""}
  </article>`;
}

// The shortcode stays the same when Instagram refreshes its signed media URLs.
function instagramRoute(post) {
  return post?.platform === "Instagram" ? "#news/ig-" + post.src.split("/")[4] : "";
}

function instagramArchive() {
  return benchItems().filter(i=>i.source==="Instagram" || i.source==="BWM");
}

function instagramArticle(route) {
  const archiveItems = instagramArchive();
  const item = archiveItems.find(i=>i.href===route);
  if (!item) return `<article class="news-story"><a href="#news">← Club news</a>
    <p role="status">${data.media===archive ? "Loading Instagram article…" : "This story is unavailable."}</p>
    <a href="https://www.instagram.com/benchwarmersfcsg/">Visit @benchwarmersfcsg ↗</a></article>`;
  const post = socialPost(item.original);
  let details;
  try { details = JSON.parse(item.article); } catch { details = null; }
  const caption = typeof details?.caption==="string" ? details.caption : "";
  const slides = Array.isArray(details?.slides) ? details.slides.slice(0,20) : [];
  const embed = `<iframe title="Instagram post from Benchwarmers FC" src="${esc(post.src)}" allowfullscreen></iframe>`;
  const frames = slides.map((slide,index)=>{
    const url = benchImage({thumbnail:slide?.url});
    if (!url) return "";
    const poster = benchImage({thumbnail:slide.poster});
    return slide.video
      ? `<video controls playsinline preload="none" poster="${esc(poster)}" src="${esc(url)}"></video>`
      : `<img loading="${index?"lazy":"eager"}" referrerpolicy="no-referrer" src="${esc(url)}" alt="${esc(item.title)} · ${index+1}">`;
  }).filter(Boolean);
  if (!details?.embed && !frames.length && item.image && post.label!=="Instagram Reel")
    frames.push(`<img src="${esc(item.image)}" alt="${esc(item.title)}">`);
  const related = archiveItems.filter(i=>i.href!==route).slice(0,3);
  return `<article class="news-story ig-story">
    <a href="#news">← Club news</a>
    <small>${item.topic}${item.day ? " · "+date(item.day) : ""}</small>
    <h1>${esc(item.title)}</h1>
    <div class="ig-gallery" tabindex="0" aria-label="Story media">${frames.join("") || embed}</div>
    ${frames.length>1 ? '<div class="ig-arrows"><button data-ig="-1" aria-label="Previous slide">←</button><span aria-live="polite">1 / '+frames.length+'</span><button data-ig="1" aria-label="Next slide">→</button></div>' : ""}
    <p class="ig-body">${esc(caption)}</p>
    <a href="${esc(item.original)}" target="_blank" rel="noopener">View on Instagram →</a>
    ${related.length ? '<h2>Related stories</h2>'+related.map(i=>`<a class="ig-related" href="${esc(i.href)}">${esc(i.title)} →</a>`).join("") : ""}
  </article>`;
}

document.addEventListener("error",e=>{
  const el=e.target;
  if (!el.matches?.(".ig-gallery img,.ig-gallery video")) return;
  const link=el.closest("article").querySelector('a[target="_blank"]');
  const frame=document.createElement("iframe");
  frame.title="Original Instagram post";
  frame.src=socialPost(link.href).src;
  el.replaceWith(frame);
},true);

document.addEventListener("scroll",e=>{
  const gallery=e.target;
  if (!gallery.matches?.(".ig-gallery")) return;
  const counter=gallery.parentElement.querySelector(".ig-arrows span");
  if (counter) counter.textContent=(Math.round(gallery.scrollLeft/gallery.clientWidth)+1)+" / "+gallery.children.length;
},true);

document.addEventListener("click",e=>{
  const button=e.target.closest("[data-ig]");
  if (!button) return;
  const gallery=button.closest("article").querySelector(".ig-gallery");
  const count=gallery.children.length;
  const index=(Math.round(gallery.scrollLeft/gallery.clientWidth)+Number(button.dataset.ig)+count)%count;
  gallery.scrollTo({left:index*gallery.clientWidth,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
});
