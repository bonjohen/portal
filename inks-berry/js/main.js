(() => {
  const C = { fir:"#2F4A3A", moss:"#6B8F5E", fern:"#A9C29A", berry:"#6A3B5C", cedar:"#7A5537", cream:"#F5F0E6" };

  const CATS = {
    soaps:   { label:"Soaps",          blurb:"Cold-process bars scented with forest and fruit.", bg:"#DCE6D3" },
    candles: { label:"Candles",        blurb:"Soy candles that smell like a cabin in the rain.",  bg:"#EADFCF" },
    sewing:  { label:"Sewing",         blurb:"Totes, pouches and practical things, stitched.",    bg:"#E4D6E0" },
    crafts:  { label:"Arts & Crafts",  blurb:"Cards, prints and pressed-botanical pieces.",       bg:"#D6E2DD" }
  };

  // Placeholder illustrations (replace with <img> once photos exist)
  const ART = {
    soaps:   `<svg width="45%" viewBox="0 0 100 70"><rect x="8" y="16" width="84" height="46" rx="10" fill="${C.fern}"/><rect x="8" y="16" width="84" height="16" rx="8" fill="${C.moss}"/><circle cx="72" cy="10" r="5" fill="#fff" opacity=".8"/><circle cx="84" cy="5" r="3" fill="#fff" opacity=".8"/><path d="M30 44q20-12 40 0" stroke="${C.fir}" stroke-width="2.5" fill="none"/></svg>`,
    candles: `<svg width="35%" viewBox="0 0 60 90"><path d="M30 2c6 10 7 16 0 24c-7-8-6-14 0-24z" fill="#E8B04A"/><line x1="30" y1="26" x2="30" y2="33" stroke="${C.fir}" stroke-width="2"/><rect x="6" y="33" width="48" height="55" rx="6" fill="${C.cream}" stroke="${C.cedar}" stroke-width="2"/><rect x="6" y="52" width="48" height="16" fill="${C.cedar}" opacity=".7"/></svg>`,
    sewing:  `<svg width="42%" viewBox="0 0 100 80"><ellipse cx="38" cy="44" rx="26" ry="30" fill="${C.berry}"/><ellipse cx="38" cy="44" rx="26" ry="30" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 4" opacity=".6"/><line x1="58" y1="70" x2="94" y2="6" stroke="${C.fir}" stroke-width="3" stroke-linecap="round"/><path d="M38 14q30 6 52 -2" stroke="${C.cream}" stroke-width="2" fill="none"/></svg>`,
    crafts:  `<svg width="45%" viewBox="0 0 100 80"><rect x="6" y="10" width="62" height="62" rx="4" fill="${C.cream}" stroke="${C.cedar}" stroke-width="2"/><path d="M12 64l16-22 12 14 10-10 14 18z" fill="${C.moss}"/><circle cx="52" cy="26" r="6" fill="#E8B04A"/><rect x="74" y="6" width="8" height="54" rx="3" fill="${C.berry}" transform="rotate(20 78 33)"/></svg>`
  };

  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));

  function buyLink(p){
    const s = SITE.shop;
    if (s.provider === "stripe" && p.stripeLink) return { href:p.stripeLink, label:"Buy" };
    if (s.provider === "etsy") return { href:p.etsyUrl || s.etsyShopUrl, label:"View on Etsy" };
    return { href:"#newsletter", label:"Notify me" };
  }

  // Categories
  $("#cats").innerHTML = Object.entries(CATS).map(([k,c]) => `
    <a class="cat" href="#shop" data-filter="${k}">
      <div class="art" style="background:${c.bg}">${ART[k]}</div>
      <div class="body"><h3>${esc(c.label)}</h3><p>${esc(c.blurb)}</p></div>
    </a>`).join("");

  // Filters + products
  const filters = [["all","All"], ...Object.entries(CATS).map(([k,c]) => [k,c.label])];
  $("#filters").innerHTML = filters.map(([k,l]) =>
    `<button class="chip${k==="all"?" active":""}" data-chip="${k}">${esc(l)}</button>`).join("");

  function renderProducts(cat){
    const list = SITE.products.filter(p => cat === "all" || p.cat === cat);
    $("#grid").innerHTML = list.map(p => {
      const b = buyLink(p);
      const ext = /^https?:/.test(b.href) ? ` target="_blank" rel="noopener"` : "";
      return `<article class="card">
        <div class="art" style="background:${CATS[p.cat].bg}">${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ""}${ART[p.cat]}</div>
        <div class="body">
          <h3>${esc(p.name)}</h3>
          <div class="meta">${esc(p.meta)}</div>
          <div class="row"><span class="price">$${p.price.toFixed(2)}</span><a class="btn" href="${esc(b.href)}"${ext}>${b.label}</a></div>
        </div>
      </article>`;
    }).join("");
    document.querySelectorAll("[data-chip]").forEach(c => c.classList.toggle("active", c.dataset.chip === cat));
  }
  renderProducts("all");

  document.addEventListener("click", e => {
    const chip = e.target.closest("[data-chip]");
    if (chip) { renderProducts(chip.dataset.chip); return; }
    const f = e.target.closest("[data-filter]");
    if (f) { renderProducts(f.dataset.filter); closeMenu(); }
    if (e.target.closest("#menu a")) closeMenu();
  });

  // Shop-all link
  const shopAll = $("#shop-all");
  if (SITE.shop.provider === "etsy") { shopAll.href = SITE.shop.etsyShopUrl; shopAll.target = "_blank"; shopAll.rel = "noopener"; shopAll.textContent = "See the full shop on Etsy"; }
  else shopAll.href = "#shop";

  // Shows
  $("#show-list").innerHTML = SITE.shows.map(s => `
    <li class="show">
      <div class="date"><small>${esc(s.month)}</small><b>${s.day}</b></div>
      <div><h3>${esc(s.name)}</h3><p>${esc(s.where)} · ${esc(s.hours)}</p></div>
      <a class="btn ghost" href="${esc(s.url)}">Details</a>
    </li>`).join("");

  // Social
  const soc = SITE.social;
  $("#social").innerHTML = [
    ["Instagram", soc.instagram], ["Facebook", soc.facebook], ["Etsy", soc.etsy], ["Email", "mailto:" + soc.email]
  ].map(([l,h]) => `<li><a href="${esc(h)}">${l}</a></li>`).join("");

  // Mobile menu
  const toggle = $(".menu-toggle"), menu = $("#menu");
  function closeMenu(){ menu.classList.remove("open"); toggle.setAttribute("aria-expanded","false"); }
  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  // Newsletter (prototype: no backend)
  $("#news-form").addEventListener("submit", e => {
    e.preventDefault();
    const v = e.target.email.value.trim();
    $("#news-msg").textContent = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)
      ? "Thanks! You're on the list (prototype — not saved yet)."
      : "Please enter a valid email address.";
  });

  $("#yr").textContent = new Date().getFullYear();
})();
