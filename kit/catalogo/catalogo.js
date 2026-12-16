// ---------- Marcos GX · Catálogo desde Google Sheets ----------
// Muestra los productos de la pestaña "Catálogo" de la hoja del cliente, publicada como CSV.
// Uso:
//   <div class="catalogo" data-csv="LINK_CSV_PUBLICADO" data-whatsapp="5281XXXXXXXX"></div>
//   <script src="catalogo.js"></script>
// Columnas (por nombre, en cualquier orden): Nombre, Precio, Categoría, Descripción, Tallas, Estilos, Fotos, Disponible, Mostrar.
(() => {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fold = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
  const list = (s) => String(s ?? "").split(/[,\n]/).map((x) => x.trim()).filter(Boolean);
  const money = (n) => "$" + Number(n).toLocaleString("es-MX", { maximumFractionDigits: 2 });

  // CSV con comillas, comas y saltos de línea dentro de los campos
  function parseCSV(text) {
    const rows = []; let row = [], field = "", quoted = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
        else if (c === '"') quoted = false;
        else field += c;
      } else if (c === '"') quoted = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field); rows.push(row); row = []; field = "";
      } else field += c;
    }
    if (field || row.length) { row.push(field); rows.push(row); }
    return rows.filter((r) => r.some((x) => x.trim()));
  }

  // Solo se aceptan imágenes por https; un link de Google Drive se convierte en imagen
  function photoUrl(link) {
    const id = link.match(/(?:id=|\/d\/)([\w-]{20,})/)?.[1];
    if (id) return `https://drive.google.com/thumbnail?id=${id}&sz=w1200`;
    return /^(https:\/\/|\.{0,2}\/)/.test(link) ? link : "";
  }

  function toProducts(rows) {
    const [head, ...body] = rows;
    const col = Object.fromEntries(head.map((h, i) => [fold(h), i]));
    const get = (r, name) => r[col[fold(name)]] ?? "";
    return body.map((r) => ({
      name: get(r, "Nombre").trim(),
      price: Number(String(get(r, "Precio")).replace(/[^0-9.]/g, "")),
      category: get(r, "Categoría").trim(),
      description: get(r, "Descripción").trim(),
      sizes: list(get(r, "Tallas")),
      styles: list(get(r, "Estilos")),
      photos: String(get(r, "Fotos")).split(/[\s,]+/).map(photoUrl).filter(Boolean),
      available: fold(get(r, "Disponible")) !== "agotado",
      visible: fold(get(r, "Mostrar")) !== "no",
    })).filter((p) => p.name && p.visible);
  }

  function card(p, wa) {
    const msg = encodeURIComponent(`Hola, me interesa: ${p.name}${p.price ? ` (${money(p.price)})` : ""}`);
    const chips = (items) => items.length ? `<ul class="cat-chips">${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
    const photo = p.photos[0]
      ? `<img src="${esc(p.photos[0])}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer">`
      : `<div class="cat-nophoto" aria-hidden="true"></div>`;
    return `<article class="cat-card${p.available ? "" : " is-soldout"}">
      <div class="cat-photo">${photo}${p.available ? "" : `<span class="cat-badge">Agotado</span>`}${p.photos.length > 1 ? `<span class="cat-count">${p.photos.length} fotos</span>` : ""}</div>
      <div class="cat-body">
        ${p.category ? `<p class="cat-category">${esc(p.category)}</p>` : ""}
        <h3>${esc(p.name)}</h3>
        ${p.price ? `<p class="cat-price">${money(p.price)}</p>` : ""}
        ${p.description ? `<p class="cat-desc">${esc(p.description)}</p>` : ""}
        ${p.sizes.length ? `<p class="cat-label">Tallas</p>${chips(p.sizes)}` : ""}
        ${p.styles.length ? `<p class="cat-label">Colores o estilos</p>${chips(p.styles)}` : ""}
        ${wa && p.available ? `<a class="cat-btn" href="https://wa.me/${esc(wa)}?text=${msg}" target="_blank" rel="noopener">Pedir por WhatsApp</a>` : ""}
      </div>
    </article>`;
  }

  function render(el, products) {
    const wa = el.dataset.whatsapp;
    const cats = [...new Set(products.map((p) => p.category).filter(Boolean))];
    let current = "";
    const draw = () => {
      const shown = current ? products.filter((p) => p.category === current) : products;
      el.querySelector(".cat-grid").innerHTML = shown.map((p) => card(p, wa)).join("") || `<p class="cat-empty">Pronto agregaremos productos.</p>`;
      el.querySelectorAll(".cat-filter").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cat === current)));
    };
    el.innerHTML = `${cats.length > 1 ? `<div class="cat-filters">${["", ...cats].map((c) => `<button type="button" class="cat-filter" data-cat="${esc(c)}">${esc(c || "Todo")}</button>`).join("")}</div>` : ""}<div class="cat-grid"></div>`;
    el.addEventListener("click", (e) => { const b = e.target.closest(".cat-filter"); if (b) { current = b.dataset.cat; draw(); } });
    draw();
  }

  async function load(el) {
    el.innerHTML = `<p class="cat-empty">Cargando productos…</p>`;
    try {
      const res = await fetch(el.dataset.csv, { cache: "no-store" });
      if (!res.ok) throw new Error(res.status);
      render(el, toProducts(parseCSV(await res.text())));
    } catch {
      el.innerHTML = `<p class="cat-empty">No se pudieron cargar los productos. Intenta de nuevo en un momento.</p>`;
    }
  }

  window.MarcosGXCatalogo = { parseCSV, toProducts };
  document.querySelectorAll(".catalogo[data-csv]").forEach(load);
})();
