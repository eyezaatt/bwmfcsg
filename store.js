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

function storeCards() {
  refreshStore();
  return '<section class="shop"><h2>Match jerseys</h2><div class="kits">' +
    ["Home","Away"].map(kit => {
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
        <div class="kit-art"><img alt="26/27 ${kit} jersey" src="${photo || kit+'.webp'}">
        <small>${status}</small>${photo?'':'<span>Concept design</span>'}</div>
        <h3>26/27 ${kit} Jersey</h3>
        ${kit==="Home"?"Cream / BWM Gold":"Purple / White"} ${cost ? " · "+cost : ""}
        ${fields.filter(k=>item[k]).map(k=>`<p><strong>${k}</strong>　${esc(item[k])}</p>`).join("")}
        ${open?`<a href="${order}" rel="noopener noreferrer" target="_blank">${status==="Pre-order"?"Pre-order":"Order"} ${kit} jersey ↗</a>`:""}
      </div>`;
    }).join("") + "</div></section>";
}
