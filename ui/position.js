export function position(host, header, store) {
  let saved = store.get("panel"),
    drag;
  const clamp = (n, limit) => Math.max(0, Math.min(n, limit));
  function fit() {
    const area = host.parentElement;
    if (!area || host.hidden) return;
    const width = area.clientWidth - host.offsetWidth;
    const height = area.clientHeight - host.offsetHeight;
    const x = Number.isFinite(saved.x) ? saved.x : width / 2;
    const y = Number.isFinite(saved.y) ? saved.y : height / 2;
    host.style.left = clamp(x, width) + "px";
    host.style.top = clamp(y, height) + "px";
  }
  function attach(area) {
    if (area === host.parentElement) return;
    observer.disconnect();
    area.append(host);
    observer.observe(area);
    fit();
  }
  const observer = new ResizeObserver(fit);
  header.onpointerdown = (e) => {
    if (e.button || e.target.closest("button") || saved.locked) return;
    const scale = host.getBoundingClientRect().width / host.offsetWidth;
    drag = {
      scale,
      x: e.clientX / scale - host.offsetLeft,
      y: e.clientY / scale - host.offsetTop,
    };
    header.setPointerCapture(e.pointerId);
  };
  header.onpointermove = (e) => {
    if (!drag || !header.hasPointerCapture(e.pointerId)) return;
    saved = {
      x: Math.round(e.clientX / drag.scale - drag.x),
      y: Math.round(e.clientY / drag.scale - drag.y),
    };
    fit();
  };
  header.onlostpointercapture = () => {
    if (!drag) return;
    drag = null;
    saved = { x: host.offsetLeft, y: host.offsetTop };
    store.set("panel", saved);
  };
  return {
    attach,
    fit,
    reset() {
      saved = { locked: saved.locked };
      store.set("panel", saved);
      fit();
    },
    lock(locked) {
      saved.locked = locked;
      store.set("panel", saved);
    },
    locked: () => !!saved.locked,
  };
}
