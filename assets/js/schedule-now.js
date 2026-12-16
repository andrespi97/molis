/* Línea de «ahora» en el horario.
   Escritorio: una línea naranja en la fila de hoy, dentro de la franja en curso,
   colocada según los minutos que han pasado hasta la franja siguiente.
   Móvil: una fila «Ahora · 18:42» en la lista de hoy, antes de la próxima clase.
   Las clases ya terminadas se atenúan. Se recalcula cada minuto. */

import { $, $$ } from "./utils.js";

const mins = (hora) => {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
};
const length = (clase) => parseInt(clase.duracion, 10) || 60;
const ends = (franja) => mins(franja.hora) + Math.max(...franja.clases.map(length));
const pad = (n) => String(n).padStart(2, "0");

function clear(root) {
  $$(".tt-now, .tt-now-row", root).forEach((n) => n.remove());
  $$(".is-past", root).forEach((n) => n.classList.remove("is-past"));
}

function markMatrix(root, day, now, label) {
  const row = $(".tt-matrix tr.is-today", root);
  if (!row) return;
  const times = $$(".tt-matrix thead th", root).map((th) => th.textContent.trim());
  const cells = $$("td", row);
  const starts = times.map(mins);

  times.forEach((t, i) => {
    const franja = day.franjas.find((f) => f.hora === t);
    if (franja && ends(franja) <= now) cells[i].classList.add("is-past");
  });

  // Solo dentro del horario del día: desde una hora antes de la primera clase
  // hasta que acaba la última.
  const first = starts[0];
  const last = Math.max(...day.franjas.map(ends));
  if (now < first - 60 || now > last) return;

  let col = 0;
  let x = 0;
  starts.forEach((s, i) => { if (s <= now) col = i; });
  if (now >= first) {
    const next = starts[col + 1] ?? last;
    x = Math.min(1, Math.max(0, (now - starts[col]) / Math.max(1, next - starts[col])));
  }
  cells[col].insertAdjacentHTML(
    "beforeend",
    `<span class="tt-now" style="--x:${x.toFixed(3)}"><i></i><span class="sr-only">Ahora, ${label}</span></span>`
  );
}

function markList(root, dayIndex, day, now, label) {
  const list = $$(".tt-day", root)[dayIndex];
  if (!list) return;
  const items = $$(":scope > li", list);
  let next = null;
  items.forEach((li, i) => {
    const franja = day.franjas[i];
    if (!franja) return;
    if (ends(franja) <= now) li.classList.add("is-past");
    if (!next && mins(franja.hora) > now) next = li;
  });
  const last = Math.max(...day.franjas.map(ends));
  if (!next && now > last) return;
  const marker = `<li class="tt-now-row" aria-label="Ahora, ${label}"><span>Ahora · ${label}</span></li>`;
  if (next) next.insertAdjacentHTML("beforebegin", marker);
  else list.insertAdjacentHTML("beforeend", marker);
}

export function markNow(root, dias, dayIndex) {
  clear(root);
  const day = dias[dayIndex];
  if (!day || !day.franjas.length) return;
  const d = new Date();
  const now = d.getHours() * 60 + d.getMinutes();
  const label = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  markMatrix(root, day, now, label);
  markList(root, dayIndex, day, now, label);
}

export function keepNow(root, dias, dayIndex) {
  markNow(root, dias, dayIndex);
  // Al minuto siguiente en punto, y luego cada minuto.
  const toNextMinute = 60000 - (Date.now() % 60000);
  setTimeout(() => {
    markNow(root, dias, dayIndex);
    setInterval(() => markNow(root, dias, dayIndex), 60000);
  }, toNextMinute);
}
