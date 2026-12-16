/* Clases: genera la imagen de vista previa y la cambia al pasar por cada fila. */

import { $, $$ } from "./utils.js";

const SIZES = "75vw";
const WIDTHS = [360, 540, 720];
// Rutas relativas a este módulo, así funcionan igual desde / y desde /molis-1/.
const IMG = new URL("../img/", import.meta.url).href;

const srcset = (slug, ext) =>
  WIDTHS.map((w) => `${IMG}disc-${slug}-${w}.${ext} ${w}w`).join(", ");

const active = (on) => (on ? ' class="is-active"' : "");

// data-img="wod" usa las fotos disc-wod-*; data-src="ruta.jpg" usa una foto suelta.
const picture = (row, on) => row.dataset.src
  ? `<img src="${new URL(row.dataset.src, document.baseURI).href}" alt="" loading="lazy" decoding="async"${active(on)}>`
  : `
  <picture>
    <source type="image/avif" srcset="${srcset(row.dataset.img, "avif")}" sizes="${SIZES}">
    <source type="image/webp" srcset="${srcset(row.dataset.img, "webp")}" sizes="${SIZES}">
    <img src="${IMG}disc-${row.dataset.img}-720.jpg" srcset="${srcset(row.dataset.img, "jpg")}" sizes="${SIZES}"
         alt="" width="720" height="900" loading="lazy" decoding="async"${active(on)}>
  </picture>`;

export function initClasses() {
  const preview = $("#classPreview");
  if (!preview) return;

  const label = $("#previewLabel");
  const rows = $$(".class-row");

  // Cada fila declara su imagen con data-img="wod" (se usa también como miniatura).
  // La miniatura se aplica al <li>; la URL va absoluta porque el var() se resuelve
  // en la hoja responsive.css, no en el documento.
  rows.forEach((row) => {
    const file = row.dataset.src
      ? new URL(row.dataset.src, document.baseURI).href
      : row.dataset.img && `${IMG}thumb-${row.dataset.img}.webp`;
    if (!file) return;
    const thumb = `url("${file}")`;
    row.style.setProperty("--thumb", thumb);
    const item = row.closest("li");
    if (item) item.style.setProperty("--thumb", thumb);
  });

  const pictures = rows
    .map((row, i) => picture(row, i === 0))
    .join("");
  if (label) label.insertAdjacentHTML("beforebegin", pictures);
  else preview.insertAdjacentHTML("afterbegin", pictures);

  const imgs = $$("img", preview);
  const names = label
    ? rows.map((row) => $(".class-row__name", row)?.textContent.trim() || "")
    : null;

  const activate = (index) => {
    imgs.forEach((img, i) => img.classList.toggle("is-active", i === index));
    if (label && names) label.textContent = `${String(index + 1).padStart(2, "0")} / ${names[index]}`;
  };

  rows.forEach((row) => {
    const index = Number(row.dataset.index) || 0;
    row.addEventListener("mouseenter", () => activate(index));
    row.addEventListener("focus", () => activate(index));
    row.addEventListener("click", () => activate(index));
  });
}
