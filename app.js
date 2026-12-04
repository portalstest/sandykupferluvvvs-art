import { SHEET_BLOCKS } from "./data/site-data.js";

let lightboxGallery = [];
let lightboxIndex = 0;

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */

function getOptimizedWixUrl(url, maxDim = 1200) {
  if (!url || !url.includes("static.wixstatic.com/media/") || url.includes("/v1/")) {
    return url;
  }
  return `${url}/v1/fit/w_${maxDim},h_${maxDim},q_90/file.webp`;
}

function formatArtworkMeta(item) {
  const parts = [];
  if (item.year) parts.push(item.year);
  if (item.medium) parts.push(item.medium);
  if (item.dimensions) parts.push(item.dimensions);
  return parts.join(" / ");
}

function createSheetImg(src, natW, alt) {
  const img = document.createElement("img");
  img.src = src;
  img.alt = alt;
  img.className = "sheet-img";
  img.style.setProperty("--w", `${natW}px`);
  img.decoding = "async";
  return img;
}

/* --------------------------------------------------------------------------
   Render Handwritten Sheet & Inline Accordions
   -------------------------------------------------------------------------- */

function renderSheet() {
  const root = document.getElementById("sheetRoot");
  root.innerHTML = "";

  SHEET_BLOCKS.forEach((block) => {
    if (block.type === "static") {
      const div = document.createElement("div");
      div.className = "sheet-block";
      div.style.marginBottom = `${block.gapAfter || 16}px`;
      div.appendChild(createSheetImg(block.img, block.natW, block.srText));
      root.appendChild(div);
      return;
    }

    if (block.type === "expandable") {
      const section = document.createElement("section");
      section.className = "expandable-section";
      section.style.marginBottom = `${block.gapAfter || 16}px`;

      const panelId = `panel-${block.id}`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "expand-trigger";
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-controls", panelId);

      const img = createSheetImg(block.img, block.natW, block.srText);
      const symbol = document.createElement("span");
      symbol.className = "expand-symbol";
      symbol.setAttribute("aria-hidden", "true");
      symbol.textContent = "+";

      btn.appendChild(img);
      btn.appendChild(symbol);

      const panel = document.createElement("div");
      panel.id = panelId;
      panel.className = "expand-panel";
      panel.hidden = true;

      let rendered = false;
      let warmed = false;

      // Pre-warm first 2 lightweight thumbnails on hover so clicking opens instantaneously
      btn.addEventListener("pointerenter", () => {
        if (warmed || !block.items || !block.items.length) return;
        warmed = true;
        block.items.slice(0, 4).forEach((item) => {
          const pre = new Image();
          pre.decoding = "async";
          pre.src = item.thumb || item.src;
        });
      });

      btn.addEventListener("click", () => {
        const isOpen = btn.getAttribute("aria-expanded") === "true";
        const nextOpen = !isOpen;
        if (nextOpen && !rendered) {
          populatePanel(panel, block);
          rendered = true;
        }
        btn.setAttribute("aria-expanded", String(nextOpen));
        symbol.textContent = nextOpen ? "–" : "+";
        panel.hidden = !nextOpen;
      });

      section.appendChild(btn);
      section.appendChild(panel);
      root.appendChild(section);
      return;
    }

    if (block.type === "contacts") {
      const footer = document.createElement("footer");
      footer.className = "contacts-group";
      footer.setAttribute("aria-label", "Contacts");

      const heading = document.createElement("p");
      heading.className = "contacts-heading";
      heading.textContent = "CONTACTS";
      footer.appendChild(heading);

      const emailP = document.createElement("p");
      emailP.className = "contact-line";
      const emailA = document.createElement("a");
      emailA.href = "mailto:sanderkupfer@gmail.com";
      emailA.className = "contact-text-link";
      emailA.textContent = "sanderkupfer@gmail.com";
      emailP.appendChild(emailA);
      footer.appendChild(emailP);

      const ig1P = document.createElement("p");
      ig1P.className = "contact-line";
      ig1P.appendChild(document.createTextNode("IG: "));
      const ig1A = document.createElement("a");
      ig1A.href = "https://www.instagram.com/sandykupferpaints";
      ig1A.target = "_blank";
      ig1A.rel = "noopener noreferrer";
      ig1A.className = "contact-text-link";
      ig1A.textContent = "@sandykupferpaints";
      ig1P.appendChild(ig1A);
      footer.appendChild(ig1P);

      const ig2P = document.createElement("p");
      ig2P.className = "contact-line";
      const ig2A = document.createElement("a");
      ig2A.href = "https://www.instagram.com/iluvvvlife";
      ig2A.target = "_blank";
      ig2A.rel = "noopener noreferrer";
      ig2A.className = "contact-text-link";
      ig2A.textContent = "@iluvvvlife";
      ig2P.appendChild(ig2A);
      footer.appendChild(ig2P);

      root.appendChild(footer);
    }
  });
}

function populatePanel(panel, block) {
  if (!block.items || block.items.length === 0) {
    const note = document.createElement("p");
    note.className = "empty-note";
    note.textContent = block.emptyNote || "Coming soon";
    panel.appendChild(note);
    return;
  }

  const gallery = block.items.map((item) => ({
    src: getOptimizedWixUrl(item.src, 2000),
    fallbackSrc: item.src,
    title: item.title || "",
    meta: formatArtworkMeta(item),
  }));

  const grid = document.createElement("div");
  grid.className = "photo-grid";

  block.items.forEach((item, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "photo-btn";
    btn.setAttribute("aria-label", item.title ? `View ${item.title}` : `View image ${idx + 1}`);
    btn.addEventListener("click", () => openLightbox(gallery, idx));

    const img = document.createElement("img");
    img.src = item.thumb || getOptimizedWixUrl(item.src, 1200);
    if (item.w && item.h) {
      img.width = item.w;
      img.height = item.h;
    }
    img.alt = item.title || `${block.srText} — ${idx + 1}`;
    img.loading = idx < 4 ? "eager" : "lazy";
    if (idx < 4) img.fetchPriority = "high";
    img.decoding = "async";
    img.addEventListener("error", () => {
      if (img.src !== item.src) img.src = item.src;
    });

    btn.appendChild(img);
    grid.appendChild(btn);
  });

  panel.appendChild(grid);
}

/* --------------------------------------------------------------------------
   Quick View Lightbox
   -------------------------------------------------------------------------- */

const lightboxEl = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxTitle = document.getElementById("lightboxTitle");
const lightboxMeta = document.getElementById("lightboxMeta");
const lightboxCounter = document.getElementById("lightboxCounter");
const lightboxCloseBtn = document.getElementById("lightboxClose");
const lightboxPrevBtn = document.getElementById("lightboxPrev");
const lightboxNextBtn = document.getElementById("lightboxNext");

function updateLightboxSlide() {
  const item = lightboxGallery[lightboxIndex];
  if (!item) return;
  lightboxImg.src = item.src;
  lightboxImg.alt = item.title;
  lightboxImg.onerror = () => {
    if (item.fallbackSrc && lightboxImg.src !== item.fallbackSrc) {
      lightboxImg.src = item.fallbackSrc;
    }
  };
  lightboxTitle.textContent = item.title;
  lightboxMeta.textContent = item.meta || "";
  lightboxCounter.textContent = `${lightboxIndex + 1} / ${lightboxGallery.length}`;
}

function openLightbox(gallery, index) {
  lightboxGallery = gallery;
  lightboxIndex = index;
  updateLightboxSlide();
  lightboxEl.classList.add("is-open");
  lightboxEl.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  lightboxCloseBtn.focus();
}

function closeLightbox() {
  lightboxEl.classList.remove("is-open");
  lightboxEl.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function stepLightbox(delta) {
  if (!lightboxGallery.length) return;
  lightboxIndex = (lightboxIndex + delta + lightboxGallery.length) % lightboxGallery.length;
  updateLightboxSlide();
}

lightboxCloseBtn.addEventListener("click", closeLightbox);
lightboxPrevBtn.addEventListener("click", () => stepLightbox(-1));
lightboxNextBtn.addEventListener("click", () => stepLightbox(1));

lightboxEl.addEventListener("click", (e) => {
  if (e.target === lightboxEl) closeLightbox();
});

window.addEventListener("keydown", (e) => {
  if (!lightboxEl.classList.contains("is-open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") stepLightbox(-1);
  if (e.key === "ArrowRight") stepLightbox(1);
});

renderSheet();
