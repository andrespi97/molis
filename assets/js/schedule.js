/* Horario compacto.
   Escritorio: una matriz días × horas que cabe en una pantalla.
   Móvil: pestañas por día (hoy preseleccionado) con la lista de ese día.
   Los datos vienen de un JSON (data-src) para que un futuro panel de admin
   solo tenga que editar ese archivo. */

import { $, $$ } from "./utils.js";
import { keepNow } from "./schedule-now.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-");
const short = (dia) => dia.slice(0, 3);
// 0 = lunes … 6 = domingo
const weekday = () => (new Date().getDay() + 6) % 7;

const chip = (c) => `
  <span class="tt-chip tt-chip--${slug(c.nombre)}${c.abierta ? " tt-chip--open" : ""}">
    <b>${esc(c.nombre)}</b><em>${esc(c.duracion)}</em>
  </span>`;

const allTimes = (dias) =>
  [...new Set(dias.flatMap((d) => d.franjas.map((f) => f.hora)))].sort();

const allClasses = (dias) =>
  [...new Map(dias.flatMap((d) => d.franjas.flatMap((f) => f.clases)).map((c) => [c.nombre, c])).values()];

function legend(dias) {
  return `<ul class="tt-legend" aria-label="Tipos de clase">${allClasses(dias)
    .map((c) => `<li class="tt-chip--${slug(c.nombre)}">${esc(c.nombre)}</li>`)
    .join("")}</ul>`;
}

function matrix(dias, today) {
  const times = allTimes(dias);
  const head = times.map((t) => `<th scope="col">${t}</th>`).join("");
  const rows = dias.map((d, i) => {
    const at = new Map(d.franjas.map((f) => [f.hora, f.clases]));
    const cells = times
      .map((t) => `<td>${(at.get(t) || []).map(chip).join("")}</td>`)
      .join("");
    const isToday = i === today;
    return `<tr${isToday ? ' class="is-today"' : ""}>
      <th scope="row">${esc(d.dia)}${isToday ? '<span class="tt-today">Hoy</span>' : ""}</th>${cells}</tr>`;
  });
  return `<div class="tt-matrix"><table>
    <caption class="sr-only">Horario semanal de clases</caption>
    <thead><tr><td></td>${head}</tr></thead>
    <tbody>${rows.join("")}</tbody></table></div>`;
}

function tabs(dias, today, uid) {
  const selected = today < dias.length ? today : 0;
  const tabBtns = dias.map((d, i) => `
    <button class="tt-tab" type="button" role="tab" id="${uid}-tab-${i}"
      aria-controls="${uid}-panel-${i}" aria-selected="${i === selected}" tabindex="${i === selected ? 0 : -1}">
      ${esc(short(d.dia))}${i === today ? '<i aria-hidden="true"></i>' : ""}
    </button>`).join("");
  const panels = dias.map((d, i) => `
    <ul class="tt-day" role="tabpanel" id="${uid}-panel-${i}" aria-labelledby="${uid}-tab-${i}"${i === selected ? "" : " hidden"}>
      ${d.franjas.map((f) => `<li><span class="tt-time">${f.hora}</span><span class="tt-classes">${f.clases.map(chip).join("")}</span></li>`).join("")}
    </ul>`).join("");
  return `<div class="tt-tabs"><div class="tt-tablist" role="tablist" aria-label="Día de la semana">${tabBtns}</div>${panels}</div>`;
}

function bindTabs(root) {
  const list = $(".tt-tablist", root);
  if (!list) return;
  const btns = $$('[role="tab"]', list);
  const select = (i, focus) => {
    btns.forEach((b, j) => {
      const on = j === i;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      $(`#${b.getAttribute("aria-controls")}`).hidden = !on;
    });
    if (focus) btns[i].focus();
  };
  btns.forEach((b, i) => b.addEventListener("click", () => select(i, false)));
  list.addEventListener("keydown", (e) => {
    const i = btns.indexOf(document.activeElement);
    if (i < 0) return;
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: btns.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select((next + btns.length) % btns.length, true);
  });
}

async function render(root, n) {
  try {
    const res = await fetch(root.dataset.src);
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    const today = weekday();
    root.innerHTML = legend(data.dias) + matrix(data.dias, today) + tabs(data.dias, today, `tt${n}`);
    bindTabs(root);
    keepNow(root, data.dias, today);
    const note = root.dataset.note && $(root.dataset.note);
    if (note && data.nota) note.textContent = data.nota;
  } catch {
    root.innerHTML = '<p class="tt-error">No hemos podido cargar el horario. Escríbenos por WhatsApp y te lo pasamos.</p>';
  }
}

export function initSchedule() {
  $$("[data-schedule]").forEach(render);
}
