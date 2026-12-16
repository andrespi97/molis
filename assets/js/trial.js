/* Clase de prueba gratis.
   Todos los botones de reserva llevan data-trial. Cuando exista el enlace de
   reserva, pégalo en TRIAL_URL y todos los botones apuntarán a él.
   Mientras tanto se usa el WhatsApp de Adrián con un mensaje ya escrito. */

import { $$ } from "./utils.js";

export const TRIAL_URL = ""; // [PENDIENTE] enlace de reserva de la clase gratis

const FALLBACK =
  "https://wa.me/34618730768?text=" +
  encodeURIComponent("Hola, quiero reservar mi clase de prueba gratis en Molis 2.0");

export function initTrial() {
  $$("[data-trial]").forEach((a) => {
    a.href = TRIAL_URL || FALLBACK;
    a.target = "_blank";
    a.rel = "noopener";
  });
}
