/* Tira de texto en movimiento con velocidad de scroll (estilo «ScrollVelocity»).
   - Avanza a una velocidad base (px/s) y el scroll de la página la empuja:
     más rápido al bajar o subir, y cambia de sentido con la dirección del scroll.
   - Se frena con suavidad al pasar el ratón y se puede arrastrar con inercia.
   - Se inclina un poco al ir rápido (skew). Con movimiento reducido se queda quieta.
   Uso: <div class="ticker" data-ticker data-velocity="90"><div class="ticker__track"><span class="ticker__item">…</span></div></div> */

import { reduceMotion } from "./utils.js";

const SKEW = 5;        // grados máximos de inclinación
const MAX_FLING = 5000;

function setup(root) {
  const track = root.querySelector(".ticker__track");
  const first = track && track.firstElementChild;
  if (!first) return;

  const base = Number(root.dataset.velocity) || 90;
  let width = 0;
  let x = 0;
  let dir = 1;
  let pace = 1;       // 0 = parado (hover / arrastre), 1 = marcha normal
  let hovered = false;
  let fling = 0;
  let scrollV = 0;    // velocidad de scroll suavizada (px/s)
  let lastY = scrollY;
  let lastT = performance.now();
  let skew = 0;
  const grab = { on: false, id: -1, lastX: 0, lastT: 0, v: 0, travel: 0 };

  // Copias suficientes para cubrir el ancho de la pantalla dos veces
  const fill = () => {
    width = first.getBoundingClientRect().width;
    if (!width) return;
    const need = Math.ceil((root.clientWidth * 2) / width) + 1;
    while (track.children.length < need) {
      const copy = first.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      track.appendChild(copy);
    }
  };
  fill();
  new ResizeObserver(fill).observe(root);

  if (reduceMotion) return;

  root.addEventListener("pointerenter", () => { hovered = true; });
  root.addEventListener("pointerleave", () => { hovered = false; });

  root.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    Object.assign(grab, { on: true, id: e.pointerId, lastX: e.clientX, lastT: e.timeStamp, v: 0, travel: 0 });
    fling = 0;
    root.setPointerCapture?.(e.pointerId);
    root.style.cursor = "grabbing";
  });
  root.addEventListener("pointermove", (e) => {
    if (!grab.on || e.pointerId !== grab.id) return;
    const dx = e.clientX - grab.lastX;
    const dt = Math.max(e.timeStamp - grab.lastT, 1);
    grab.lastX = e.clientX;
    grab.lastT = e.timeStamp;
    grab.travel += Math.abs(dx);
    x += dx;
    grab.v += ((dx / dt) * 1000 - grab.v) * (1 - Math.exp(-dt / 50));
  });
  const release = (e) => {
    if (!grab.on || e.pointerId !== grab.id) return;
    grab.on = false;
    const resting = e.timeStamp - grab.lastT > 90;
    fling = resting ? 0 : Math.max(-MAX_FLING, Math.min(MAX_FLING, grab.v));
    root.releasePointerCapture?.(e.pointerId);
    root.style.cursor = "";
  };
  root.addEventListener("pointerup", release);
  root.addEventListener("pointercancel", release);

  // Mientras está visible
  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(root);

  const frame = (now) => {
    requestAnimationFrame(frame);
    const dtMs = Math.min(now - lastT, 64);
    lastT = now;
    if (!visible || !width) { lastY = scrollY; return; }
    const sec = dtMs / 1000;

    // velocidad de scroll, suavizada (≈ muelle amortiguado)
    const instant = dtMs > 0 ? ((scrollY - lastY) / dtMs) * 1000 : 0;
    lastY = scrollY;
    scrollV += (instant - scrollV) * (1 - Math.exp(-dtMs / 70));
    if (scrollV < -1) dir = -1; else if (scrollV > 1) dir = 1;

    const targetPace = grab.on || hovered ? 0 : 1;
    pace += (targetPace - pace) * (1 - Math.exp(-dtMs / 150));

    // factor de scroll: 0–1000 px/s → 0–5 veces la velocidad base
    const boost = Math.min((Math.abs(scrollV) / 1000) * 5, 12);
    let move = dir * base * sec * (1 + boost) * pace;
    if (!grab.on && fling) {
      move += fling * sec;
      fling *= Math.exp(-dtMs / 420);
      if (Math.abs(fling) < 4) fling = 0;
    }
    x += move;
    // bucle sin saltos: x siempre entre -width y 0
    x = ((((x + width) % width) + width) % width) - width;
    track.style.transform = `translate3d(${x.toFixed(2)}px,0,0) skewX(${skew.toFixed(2)}deg)`;

    // inclinación según la velocidad que lleve (scroll o lanzamiento)
    const thrown = grab.on ? grab.v : fling;
    const surge = Math.max(Math.tanh(Math.abs(scrollV) / 1600) * pace, Math.tanh(Math.abs(thrown) / 2000));
    const heading = Math.abs(thrown) > Math.abs(scrollV) ? Math.sign(thrown) : Math.sign(move) || dir;
    skew += (-heading * SKEW * surge - skew) * (1 - Math.exp(-dtMs / 110));
  };
  requestAnimationFrame(frame);

  // Un arrastre no debe activar enlaces
  root.addEventListener("click", (e) => { if (grab.travel > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
}

export function initTicker() {
  document.querySelectorAll("[data-ticker]").forEach(setup);
}
