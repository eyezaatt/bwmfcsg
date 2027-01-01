// Add new stories at the top. Keep published slugs stable for shared links.
const clubNews = [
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
    <small>${esc(item.category)}</small><h1>${esc(item.title)}</h1>
    <img src="${item.action}" alt="${esc(item.alt)}">
    ${item.paragraphs.map(p => `<p>${esc(p)}</p>`).join("")}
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
