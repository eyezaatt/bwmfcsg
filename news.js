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
    ${clubNews.slice(0, home ? 1 : clubNews.length).map(item => `
    <a class="news-feature" href="#news/${item.slug}">
      <img src="${item.cover}" alt="">
      <div><small>${esc(item.category)}</small><h${home?3:2}>${esc(item.title)}</h${home?3:2}>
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
