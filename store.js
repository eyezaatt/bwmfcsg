const storeBanner = `<div class="store-banner"><div class="wrap">
  <i>Welcome to the bench.</i><h1>Club <b>Store</b></h1>
  <strong>26/27　 ━━━　 Kit collection</strong></div></div>`;

let storeItems = [], nextStoreCheck = 0;
async function refreshStore() {
  if (Date.now() < nextStoreCheck) return;
  nextStoreCheck = Date.now() + 240000;
  try {
    const url = new URL(feeds.database);
    url.searchParams.set("gid", "823601274");
    const response = await fetch(url, {cache:"no-store", signal:AbortSignal.timeout(12000)});
    if (!response.ok) throw Error("Store Feed unavailable");
    const csv = Papa.parse(await response.text(), {
      header:true, skipEmptyLines:"greedy", transform:v=>v.trim()
    });
    if (csv.errors.length || csv.meta.fields.join(",") !==
      "Kit,Price SGD,Sizes,Personalisation,Payment,Delivery,Availability,Photo URL,Order URL")
      throw Error("Store Feed schema");
    storeItems = csv.data;
  } catch {
    // Unpublished or unavailable feed. Show the two concept kits only.
    storeItems = [];
  }
  if (location.hash === "#shop") render();
}

function storeURL(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? esc(url.href) : "";
  } catch { return ""; }
}

let showArtwork = false;
document.addEventListener("change", event => {
  if (event.target.id !== "kit-artwork") return;
  showArtwork = event.target.checked;
  render();
  document.getElementById("kit-artwork").focus({preventScroll:true});
});

function storeCards() {
  refreshStore();
  return `<section class="shop"><div class="kit-heading"><h2>26/27 Kits</h2>
      <label><input type="checkbox" id="kit-artwork" ${showArtwork?"checked":""}> Show Kyna artwork</label></div>
      <div class="kits">` +
    Object.entries(collection).map(([kit, design]) => {
      const matches = storeItems.filter(item=>item.Kit === kit);
      const item = matches.length === 1 ? matches[0] : {};
      const photo = storeURL(item["Photo URL"]), order = storeURL(item["Order URL"]);
      const price = item["Price SGD"];
      const cost = /^\d+(\.\d{1,2})?$/.test(price) && Number(price)>0 ?
        "S$"+Number(price).toFixed(2) : "";
      const fields = ["Sizes","Personalisation","Payment","Delivery"];
      const open = ["In stock","Pre-order"].includes(item.Availability)
        && cost && order && fields.every(k=>item[k]);
      const status = open || item.Availability === "Sold out" ? item.Availability : "Coming soon";
      return `<div class="kit">
        ${kitGallery(kit,design,photo,status)}
        <h3>26/27 ${kit==="GK"?"Goalkeeper":kit} Jersey</h3>
        ${esc(design.colours)} ${cost ? " · "+cost : ""}
        ${fields.filter(k=>item[k]).map(k=>`<p><strong>${k}</strong>　${esc(item[k])}</p>`).join("")}
        ${open?`<a href="${order}" rel="noopener noreferrer" target="_blank">${status==="Pre-order"?"Pre-order":"Order"} ${kit} jersey ↗</a>`:""}
      </div>`;
    }).join("") + "</div><p class=kit-note>Studio mockups are AI-generated previews. Refer to Kyna Jerseys’ artwork for design details. Names and numbers are examples. Colours may vary by display.</p></section>";
}

function kitViews(kit) {
  return Object.fromEntries(["Front","Back","Shorts"].map(view =>
    [view, `kits/${kit}-${view}.jpg`]));
}
const collection = {
  Home: { colours:"Cream / Black / Gold", views:kitViews("Home") },
  Away: { colours:"Purple / White", views:kitViews("Away") },
  GK: { colours:"Blue / Black", views:kitViews("GK") }
};
const activeViews = new Map();

function kitGallery(kit, design, photo, status) {
  const views = {...design.views};
  if (!showArtwork) {
    for (const view of Object.keys(views)) views[view] = `kits/studio-${view}.webp`;
  }
  if (photo && !showArtwork) views.Front = photo;
  const labels = Object.keys(views);
  const selected = labels.includes(activeViews.get(kit)) ? activeViews.get(kit) : labels[0];
  const options = labels.map(label => `<button type="button" aria-pressed="${selected===label}"
    data-kit-view="${label}" data-kit="${esc(kit)}" data-src="${views[label]}">${label}</button>`).join("");
  const spin = showArtwork || photo ? "" : `
    <div class="turn-controls">
      <button type="button" data-kit-step="-1" aria-label="Rotate ${kit} left">←</button>
      <output>${selected==="Back"?"180°":"Drag to rotate"}</output>
      <button type="button" data-kit-step="1" aria-label="Rotate ${kit} right">→</button>
    </div>`;
  return `<div class="kit-art" data-angle="${selected==="Back"?4:0}" data-view="${selected}" data-design="${kit}"><div class="kit-frame"><img alt="26/27 ${esc(kit)} ${selected || 'jersey concept'}"
    src="${views[selected]}"></div>
    <small>${status}</small>${spin}</div>
    ${labels.length>1 ? `<div class="kit-options" role="group" aria-label="${esc(kit)} kit views">${options}</div>` : ''}`;
}

document.addEventListener("click", event => {
  const button = event.target.closest("[data-kit-view]");
  if (!button) return;
  const {kit, kitView, src} = button.dataset;
  activeViews.set(kit,kitView);
  const image = button.closest(".kit").querySelector(".kit-art img");
  const art = image.closest(".kit-art");
  art.dataset.view = kitView;
  art.dataset.angle = kitView === "Back" ? 4 : 0;
  image.style.objectPosition = "";
  const output = art.querySelector("output");
  if (output) output.value = kitView === "Back" ? "180°" : "Drag to rotate";
  image.src = src;
  image.alt = `26/27 ${kit} ${kitView}`;
  for (const option of button.parentElement.children)
    option.setAttribute("aria-pressed", String(option===button));
});

function kitShowcase() {
  const entries = Object.entries(collection).filter(([,design])=>design.views.Front);
  if (!entries.length) return "";
  return `<a class="kit-showcase" href="#shop"><strong>26/27 Kit Collection →</strong>
    <div>${entries.map(([kit,design])=>`<div class="kit-frame" data-design="${kit}"><img loading="lazy" src="kits/studio-Front.webp" alt="${esc(kit)} jersey"></div>`).join("")}</div></a>`;
}

// Front and back use the catalogue images. Each side occupies one sprite row.
function rotateKit(art, step) {
  const angle = (step % 8 + 8) % 8;
  const kit = art.dataset.design;
  const image = art.querySelector("img");
  const view = angle === 0 ? "Front" : angle === 4 ? "Back" : "Side";
  art.dataset.angle = angle;
  art.dataset.view = view;
  const src = view === "Side" ? `kits/turn-${kit}.webp` : `kits/studio-${view}.webp`;
  if (image.getAttribute("src") !== src) image.src = src;
  image.style.objectPosition = view === "Side"
    ? `${(Math.min(angle, 8-angle)-1)*50}% ${angle<4?0:100}%` : "";
  image.style.setProperty("--origin", image.style.objectPosition);
  image.alt = `${kit} jersey at ${angle*45} degrees`;
  art.querySelector("output").value = angle*45 + "°";
  activeViews.set(kit, angle>2 && angle<6 ? "Back" : "Front");
  for (const option of art.closest(".kit").querySelectorAll("[data-kit-view]"))
    option.setAttribute("aria-pressed", String(option.dataset.kitView === view));
}

document.addEventListener("click", e => {
  const button = e.target.closest(".turn-controls button");
  if (!button) return;
  const art = button.closest(".kit-art");
  rotateKit(art, Number(art.dataset.angle) + Number(button.dataset.kitStep));
});

document.addEventListener("pointerdown", e => {
  const frame = e.target.closest(".kit-frame");
  const art = frame?.closest(".kit-art");
  if (!art?.querySelector(".turn-controls") || art.dataset.view==="Shorts" ||
      !e.isPrimary || e.button !== 0) return;
  frame.setPointerCapture(e.pointerId);
  const start = Number(art.dataset.angle);
  frame.onpointermove = move => {
    if (move.pointerId !== e.pointerId) return;
    const next = start + Math.round((e.clientX-move.clientX)*8/frame.clientWidth);
    if (next !== Number(art.dataset.angle)) rotateKit(art,next);
  };
  frame.onlostpointercapture = () => { frame.onpointermove = null; };
});
