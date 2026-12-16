/* Contadores tipo cuentakilómetros: cada cifra de .stats gira como un rodillo
   hasta su valor, de izquierda a derecha, con un leve desenfoque vertical al ir rápido.
   Solo anima enteros; marcadores como «XXX» se quedan como están.
   Con movimiento reducido (o sin IntersectionObserver) se ve el número final. */

import { reduceMotion } from "./utils.js";

const CELL = 1.2;          // alto de cada cifra, en em
const DURATION = 2.2;      // segundos
const STAGGER = 0.07;      // retraso entre cifras
const ease = (t) => (t >= 1 ? 1 : (1 - Math.pow(2, -10 * t)) / (1 - Math.pow(2, -10)));
const mod10 = (v) => ((v % 10) + 10) % 10;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const SVG = "http://www.w3.org/2000/svg";

function build(el, target, uid) {
  const digits = String(target).split("").map(Number);
  const n = digits.length;
  el.setAttribute("aria-label", String(target));

  const roll = document.createElement("span");
  roll.setAttribute("aria-hidden", "true");
  roll.style.cssText = "display:inline-flex;white-space:pre;user-select:none";

  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.position = "absolute";
  const defs = document.createElementNS(SVG, "defs");
  svg.appendChild(defs);

  const cols = digits.map((to, i) => {
    const rank = n - 1 - i; // 0 = unidades
    const turns = Math.min(Math.floor(target / 10 ** (rank + 1)), Math.max(0, 3 - rank));
    const delta = mod10(to) + 10 * turns;

    const box = document.createElement("span");
    box.style.cssText = `display:inline-block;height:${CELL}em;line-height:${CELL}em;overflow:hidden;position:relative`;
    const strip = document.createElement("span");
    strip.style.cssText = `display:flex;flex-direction:column;transform:translateY(${-CELL}em)`;
    const cells = [-1, 0, 1, 2].map((off) => {
      const c = document.createElement("span");
      c.style.height = `${CELL}em`;
      c.textContent = String(mod10(off));
      strip.appendChild(c);
      return c;
    });
    box.appendChild(strip);
    roll.appendChild(box);

    const filter = document.createElementNS(SVG, "filter");
    filter.setAttribute("id", `${uid}-${i}`);
    filter.setAttribute("x", "-20%"); filter.setAttribute("y", "-50%");
    filter.setAttribute("width", "140%"); filter.setAttribute("height", "200%");
    filter.setAttribute("color-interpolation-filters", "sRGB");
    const blur = document.createElementNS(SVG, "feGaussianBlur");
    blur.setAttribute("stdDeviation", "0 0");
    filter.appendChild(blur);
    defs.appendChild(filter);

    return { strip, cells, blur, delta, base: 0, sigma: 0, id: `${uid}-${i}` };
  });

  el.textContent = "";
  el.append(roll, svg);
  return cols;
}

function play(el, cols) {
  const cell = (parseFloat(getComputedStyle(el).fontSize) || 16) * CELL;
  const n = cols.length;
  const stagger = n > 1 ? Math.min(STAGGER, (DURATION * 0.4) / (n - 1)) : 0;
  const span = Math.max(0.001, DURATION - stagger * (n - 1));
  const t0 = performance.now();

  const frame = (now) => {
    const t = (now - t0) / 1000;
    let done = true;
    cols.forEach((col, i) => {
      const u = clamp01((t - i * stagger) / span);
      if (u < 1) done = false;
      const pos = col.delta * ease(u);
      const base = Math.floor(pos);
      if (base !== col.base) {
        col.base = base;
        col.cells.forEach((c, off) => { c.textContent = String(mod10(base + off - 1)); });
      }
      col.strip.style.transform = `translateY(${(-(1 + pos - base) * CELL).toFixed(4)}em)`;

      // desenfoque vertical según la velocidad de giro
      const u0 = Math.max(0, u - 0.004), u1 = Math.min(1, u + 0.004);
      const speed = u1 > u0 ? (col.delta * (ease(u1) - ease(u0))) / (u1 - u0) / span : 0;
      const sigma = u > 0 && u < 1 ? Math.min(cell * 0.05, (speed * cell) / 600) : 0;
      if (Math.abs(sigma - col.sigma) > 0.05 || (sigma === 0 && col.sigma !== 0)) {
        col.sigma = sigma;
        if (sigma > 0.2) {
          col.blur.setAttribute("stdDeviation", `0 ${sigma.toFixed(2)}`);
          col.strip.style.filter = `url(#${col.id})`;
        } else col.strip.style.filter = "";
      }
    });
    if (!done) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

export function initCounters() {
  const items = [...document.querySelectorAll(".stats dd > span")]
    .filter((el) => /^\d+$/.test(el.textContent.trim()));
  if (!items.length || reduceMotion || !("IntersectionObserver" in window)) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      io.unobserve(entry.target);
      play(entry.target, entry.target._cols);
    });
  }, { threshold: 0.6 });

  items.forEach((el, i) => {
    el._cols = build(el, Number(el.textContent.trim()), `cnt${i}`);
    io.observe(el);
  });
}
