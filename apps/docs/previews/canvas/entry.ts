import { mountCanvas } from "./camera.ts";
let cleanup = mountCanvas();
function restore(event: PageTransitionEvent) {
  if (event.persisted) cleanup = mountCanvas();
}
window.addEventListener("pageshow", restore);
document.addEventListener(
  "astro:before-swap",
  () => {
    cleanup();
    window.removeEventListener("pageshow", restore);
  },
  { once: true },
);
