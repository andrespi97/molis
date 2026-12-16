/* Tarifas: pinta planes y extras desde un JSON (data-src).
   Igual que el horario, un futuro panel de admin solo tendrá que editar ese archivo. */

import { $$ } from "./utils.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const pending = (item) => (item.pendiente ? ' data-pending="[PENDIENTE] precio"' : "");

// "44,90" → 44 grande y ",90" más pequeño, como en el cartel de tarifas.
const amount = (precio) => {
  const [int, dec] = String(precio).split(",");
  return esc(int) + (dec ? `<i>,${esc(dec)}</i>` : "");
};

const plan = (p) => `
  <article class="plan${p.destacado ? " plan--featured" : ""}">
    ${p.destacado ? `<span class="plan__badge">${esc(p.destacado)}</span>` : ""}
    <div class="plan__head"><h3>${esc(p.nombre)}</h3><p>${esc(p.lema)}</p></div>
    <p class="price"><span${pending(p)}>${amount(p.precio)}</span><span class="price__unit"><sup>€</sup><small>${esc(p.periodo)}</small></span></p>
    <ul>${p.incluye.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
  </article>`;

const extra = (x) => `<li><span>${esc(x.nombre)}${x.detalle ? `<small>${esc(x.detalle)}</small>` : ""}</span><strong${pending(x)}>${esc(x.precio)}</strong></li>`;

async function render(root) {
  try {
    const res = await fetch(root.dataset.src);
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    root.innerHTML = `
      <div class="plans">${data.planes.map(plan).join("")}</div>
      ${data.extras?.length ? `<ul class="extras">${data.extras.map(extra).join("")}</ul>` : ""}
      ${data.nota ? `<p class="pricing__note">${esc(data.nota)}</p>` : ""}`;
  } catch {
    // Si el JSON no carga, se queda el contenido de respaldo del HTML.
  }
}

export function initPricing() {
  $$("[data-pricing]").forEach(render);
}
