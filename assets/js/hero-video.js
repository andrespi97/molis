/* Vídeo de fondo del hero de Molis 2.0.
   Solo se descarga en pantallas de 768px o más, sin ahorro de datos y sin
   movimiento reducido; si no, se queda la foto fija. Tiene botón de pausa. */

import { $, reduceMotion } from "./utils.js";

export function initHeroVideo() {
  const media = $(".hero2__media");
  const video = media && $("video", media);
  const toggle = $(".hero2__toggle");
  if (!video || !toggle) return;

  const wide = window.matchMedia("(min-width: 768px)").matches;
  const saveData = navigator.connection && navigator.connection.saveData;
  if (reduceMotion || !wide || saveData) return;

  const sync = () => {
    const paused = video.paused;
    toggle.textContent = paused ? "Reproducir" : "Pausa";
    toggle.setAttribute("aria-label", paused ? "Reproducir vídeo de fondo" : "Pausar vídeo de fondo");
  };

  video.src = video.dataset.src;
  video.addEventListener("playing", () => media.classList.add("is-playing"), { once: true });
  video.addEventListener("play", sync);
  video.addEventListener("pause", sync);
  toggle.addEventListener("click", () => (video.paused ? video.play().catch(() => {}) : video.pause()));
  toggle.hidden = false;
  video.play().catch(sync);
  sync();
}
