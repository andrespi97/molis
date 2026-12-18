/* Vídeo de fondo del hero de Molis 2.0.
   Se descarga si no hay ahorro de datos ni movimiento reducido;
   si no, se queda la foto fija. Se pausa al salir del viewport. */

import { $, reduceMotion } from "./utils.js";

export function initHeroVideo() {
  const media = $(".hero3__media") || $(".hero2__media");
  const video = media && $("video", media);
  const hero = media && media.closest(".hero3, .hero2");
  if (!video || !hero) return;

  const saveData = navigator.connection && navigator.connection.saveData;
  if (reduceMotion || saveData) return;

  // muted + playsInline como propiedad: iOS Safari a veces ignora solo el atributo HTML.
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");
  video.src = video.dataset.src;
  video.addEventListener("playing", () => media.classList.add("is-playing"), { once: true });

  const tryPlay = () => video.play().catch(() => {});

  // Si el autoplay falla (p. ej. Low Power Mode), reintentar al primer gesto.
  const unlock = () => {
    tryPlay();
    window.removeEventListener("touchstart", unlock);
    window.removeEventListener("click", unlock);
  };
  window.addEventListener("touchstart", unlock, { once: true, passive: true });
  window.addEventListener("click", unlock, { once: true });

  new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) tryPlay();
      else video.pause();
    },
    { threshold: 0.15 },
  ).observe(hero);
}
