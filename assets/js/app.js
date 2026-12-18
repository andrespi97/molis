/* =========================================================
   MOLIS BOX · punto de entrada (Molis 2.0 en / y Molis 1.0 en /molis-1/)
   Cada interacción vive en su propio módulo de assets/js/ y no hace nada
   si su elemento no está en la página.
   ========================================================= */

import { initNav } from "./nav.js?v=hero-video-5";
import { initReveals, initScrollSpy } from "./reveal.js";
import { initClasses } from "./classes.js";
import { initSchedule } from "./schedule.js";
import { initPricing } from "./pricing.js";
import { initTrial } from "./trial.js";
import { initParallax } from "./parallax.js";
import { initVideo } from "./video.js";
import { initHeroVideo } from "./hero-video.js?v=hero-video-5";
import { initTicker } from "./ticker.js";
import { initCounters } from "./counters.js";
import { initYear } from "./year.js";

initNav();
initReveals();
initScrollSpy();
initClasses();
initSchedule();
initPricing();
initTrial();
initParallax();
initVideo();
initHeroVideo();
initTicker();
initCounters();
initYear();
