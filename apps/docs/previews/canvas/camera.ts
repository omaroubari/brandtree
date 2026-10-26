import {
  defaultCamera,
  fitCamera,
  readCamera,
  storageKey,
  validCamera,
  zoomAt,
  type Camera,
} from "./camera-state.ts";

/** Camera owns the host only. The actual examples remain untouched. */
export function mountCanvas(): () => void {
  const viewport = document.querySelector<HTMLElement>("[data-canvas]")!;
  const world = document.querySelector<HTMLElement>("[data-world]")!;
  const output = document.querySelector<HTMLOutputElement>("[data-zoom]")!;
  const abort = new AbortController();
  const { signal } = abort;
  let camera: Camera = { ...defaultCamera };
  let interacted = false;
  try {
    const saved = readCamera(localStorage.getItem(storageKey));
    if (saved) {
      camera = saved;
      interacted = true;
    }
  } catch {}
  let raf = 0;
  let fitTimer: ReturnType<typeof setTimeout>;
  let saveTimer: ReturnType<typeof setTimeout>;
  let destroyed = false;
  const points = new Map<number, { x: number; y: number }>();

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ version: 1, camera }));
    } catch {}
  }
  function paint() {
    raf = 0;
    world.style.transform = `translate(${camera.x}px, ${camera.y}px) scale(${camera.zoom})`;
    output.value = `${Math.round(camera.zoom * 100)}%`;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 180);
  }
  function update(next: Camera, user = true) {
    if (!validCamera(next) || destroyed) return;
    camera = next;
    interacted ||= user;
    if (!raf) raf = requestAnimationFrame(paint);
  }
  function fit(user = true) {
    update(
      fitCamera(
        viewport.clientWidth,
        viewport.clientHeight,
        world.offsetWidth,
        world.offsetHeight,
      ),
      user,
    );
  }
  function settle() {
    clearTimeout(fitTimer);
    fitTimer = setTimeout(() => {
      if (!interacted) fit(false);
    }, 200);
  }
  const observer = new ResizeObserver(settle);
  observer.observe(world);
  observer.observe(viewport);
  function reveal(element: HTMLElement) {
    const rect = element.getBoundingClientRect();
    const dx =
      rect.left < 24
        ? 24 - rect.left
        : rect.right > innerWidth - 24
          ? innerWidth - 24 - rect.right
          : 0;
    const dy =
      rect.top < 24
        ? 24 - rect.top
        : rect.bottom > innerHeight - 96
          ? innerHeight - 96 - rect.bottom
          : 0;
    if (dx || dy) update({ ...camera, x: camera.x + dx, y: camera.y + dy });
  }
  function navigate(event: MouseEvent, doc: Document) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const target = event.target as Element;
    const link = target.closest<HTMLAnchorElement>("a[href]");
    if (!link || link.hasAttribute("download")) return;
    const url = new URL(link.href, doc.baseURI);
    const group =
      url.origin === location.origin &&
      url.pathname === location.pathname &&
      url.hash
        ? document.getElementById(url.hash.slice(1))
        : null;
    if (group?.classList.contains("canvas-group")) {
      event.preventDefault();
      const box = group as HTMLElement;
      update({
        zoom: camera.zoom,
        x: 32 - box.offsetLeft * camera.zoom,
        y: 32 - box.offsetTop * camera.zoom,
      });
    } else {
      // Keep the explorer open; downloads keep their native behavior.
      event.preventDefault();
      window.open(url.href, "_blank", "noopener,noreferrer");
    }
  }
  viewport.addEventListener(
    "focusin",
    (event) => {
      if (event.target instanceof HTMLElement && event.target !== viewport)
        reveal(event.target);
    },
    { signal },
  );
  viewport.addEventListener(
    "scroll",
    () => {
      if (!viewport.scrollTop && !viewport.scrollLeft) return;
      viewport.scrollTop = 0;
      viewport.scrollLeft = 0;
      if (
        document.activeElement instanceof HTMLElement &&
        world.contains(document.activeElement)
      )
        reveal(document.activeElement);
    },
    { signal },
  );
  document.addEventListener("click", (event) => navigate(event, document), {
    signal,
  });
  viewport.addEventListener(
    "wheel",
    (event) => {
      if ((event.target as Element).closest(".canvas-slot")) return;
      event.preventDefault();
      const unit =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? viewport.clientHeight
            : 1;
      if (event.ctrlKey || event.metaKey)
        update(
          zoomAt(
            camera,
            Math.exp(-event.deltaY * unit * 0.01),
            event.clientX,
            event.clientY,
          ),
        );
      else
        update({
          ...camera,
          x: camera.x - event.deltaX * unit,
          y: camera.y - event.deltaY * unit,
        });
    },
    { signal, passive: false },
  );
  viewport.addEventListener(
    "pointerdown",
    (event) => {
      if (
        event.button !== 0 ||
        (event.target as Element).closest(".canvas-slot")
      )
        return;
      viewport.focus({ preventScroll: true });
      points.set(event.pointerId, { x: event.clientX, y: event.clientY });
      viewport.setPointerCapture(event.pointerId);
    },
    { signal },
  );
  viewport.addEventListener(
    "pointermove",
    (event) => {
      const old = points.get(event.pointerId);
      if (!old) return;
      const others = [...points.entries()].filter(
        ([id]) => id !== event.pointerId,
      );
      const next = { x: event.clientX, y: event.clientY };
      if (others.length === 1) {
        const other = others[0][1];
        const distance = Math.hypot(old.x - other.x, old.y - other.y);
        const newDistance = Math.hypot(next.x - other.x, next.y - other.y);
        const center = { x: (old.x + other.x) / 2, y: (old.y + other.y) / 2 };
        const zoomed = zoomAt(
          camera,
          distance > 0 ? newDistance / distance : 1,
          center.x,
          center.y,
        );
        update({
          ...zoomed,
          x: zoomed.x + (next.x - old.x) / 2,
          y: zoomed.y + (next.y - old.y) / 2,
        });
      } else if (others.length === 0)
        update({
          ...camera,
          x: camera.x + next.x - old.x,
          y: camera.y + next.y - old.y,
        });
      points.set(event.pointerId, next);
    },
    { signal },
  );
  function release(id: number) {
    points.delete(id);
    if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
  }
  function cancel() {
    for (const id of [...points.keys()]) release(id);
  }
  for (const type of [
    "pointerup",
    "pointercancel",
    "lostpointercapture",
  ] as const)
    viewport.addEventListener(type, (event) => release(event.pointerId), {
      signal,
    });
  window.addEventListener("blur", cancel, { signal });
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) {
        cancel();
        save();
      }
    },
    { signal },
  );
  viewport.addEventListener(
    "keydown",
    (event) => {
      if (
        event.target !== viewport ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      )
        return;
      const directions: Record<string, [number, number]> = {
        ArrowLeft: [80, 0],
        ArrowRight: [-80, 0],
        ArrowUp: [0, 80],
        ArrowDown: [0, -80],
      };
      if (event.key in directions) {
        event.preventDefault();
        const [x, y] = directions[event.key];
        update({ ...camera, x: camera.x + x, y: camera.y + y });
      } else if (["+", "=", "-"].includes(event.key)) {
        event.preventDefault();
        update(
          zoomAt(
            camera,
            event.key === "-" ? 1 / 1.2 : 1.2,
            innerWidth / 2,
            innerHeight / 2,
          ),
        );
      } else if (event.key === "Home") {
        event.preventDefault();
        fit();
      } else if (event.key === "Escape") cancel();
    },
    { signal },
  );
  document
    .querySelector("[data-fit]")!
    .addEventListener("click", () => fit(), { signal });
  document
    .querySelector("[data-reset]")!
    .addEventListener("click", () => update({ ...defaultCamera }), { signal });
  const systemTheme = matchMedia("(prefers-color-scheme: dark)");
  const themeButton = document.querySelector<HTMLButtonElement>(
    "[data-theme-toggle]",
  )!;
  function syncThemeButton() {
    const dark =
      document.documentElement.dataset.theme === "dark" ||
      (!document.documentElement.dataset.theme && systemTheme.matches);
    themeButton.setAttribute("aria-pressed", String(dark));
  }
  themeButton.addEventListener(
    "click",
    () => {
      const dark = themeButton.getAttribute("aria-pressed") === "true";
      const theme = dark ? "light" : "dark";
      // Use Blume's existing root attribute and storage protocol. Portals
      // inherit these tokens from the same document root.
      document.documentElement.dataset.theme = theme;
      try {
        localStorage.setItem("blume-theme", theme);
      } catch {}
      syncThemeButton();
    },
    { signal },
  );
  systemTheme.addEventListener("change", syncThemeButton, { signal });
  syncThemeButton();
  paint();
  if (!interacted) fit(false);
  window.addEventListener("pagehide", cleanup, { signal, once: true });
  function cleanup() {
    if (destroyed) return;
    destroyed = true;
    save();
    cancel();
    abort.abort();
    observer.disconnect();
    cancelAnimationFrame(raf);
    clearTimeout(fitTimer);
    clearTimeout(saveTimer);
  }
  return cleanup;
}
