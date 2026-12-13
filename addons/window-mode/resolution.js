import { page } from "../../core/client.js";

export const custom = "custom";
export const label = ({ w, h }) => w + " × " + h;

export function resolutions(e) {
  const res = e.ResolutionData;
  const base = res.KEY._DEFAULT;
  const mode = e.windowMode;
  const native = mode.getContent();
  const options = native.find(".resolution-menu-wrapper .option").toArray();
  const checkbox = native
    .closest(".subgroup-content")
    .find("#settings_WINDOW_MODE_CHECKBOX")[0];
  const sizes = new Map();
  for (const option of options) {
    const text = option.querySelector(".text")?.textContent.trim();
    const key =
      option.getAttribute("value") === "0"
        ? base
        : Object.keys(res.RES).find((id) => res.RES[id] === text);
    if (key && res.DATA[key]) sizes.set(key, option);
  }
  const presets = [...sizes.keys()].filter((k) => k !== base);
  if (!sizes.has(base) || !presets.length || !checkbox)
    throw Error("Brak rozdzielczości NI");
  const choices = presets
    .map((k) => [k, label(res.DATA[k])])
    .concat([[custom, "Własny rozmiar"]]);
  const first = presets.includes(res.KEY._920_X_555)
    ? res.KEY._920_X_555
    : presets[0];
  const current = () => e.resolution.getResolutionKey();
  const dimensions = (cfg) =>
    cfg.size === custom ? { w: cfg.w, h: cfg.h } : res.DATA[cfg.size];

  function validate(cfg) {
    const { w, h } = dimensions(cfg) ?? {};
    if (![w, h].every((n) => Number.isSafeInteger(n) && n > 0))
      return "Podaj dodatnie, całkowite wymiary w pikselach.";
    const zoom = Number(e.zoomFactor) || 1;
    const scale = cfg.size === custom ? zoom : Math.max(1, zoom);
    if (w * scale >= window.innerWidth || h * scale >= window.innerHeight)
      return "Rozmiar nie mieści się w oknie przy obecnej skali NI.";
    if (cfg.size !== custom) return "";
    const map = e.interface.get$gameLayer()[0];
    const frame = e.interface.get$interfaceLayer()[0];
    const border = 7;
    const width = frame.clientWidth - map.clientWidth + 2 * border;
    const height = frame.clientHeight - map.clientHeight + 2 * border;
    if (w <= width || h <= height)
      return "Zostaw miejsce na mapę pomiędzy kolumnami i panelami NI.";
    return "";
  }

  function profile({ w, h }) {
    const area = (k) => res.DATA[k].w * res.DATA[k].h;
    const sorted = presets.toSorted((a, b) => area(b) - area(a));
    return (
      sorted.find((k) => res.DATA[k].w <= w && res.DATA[k].h <= h) ??
      sorted.at(-1)
    );
  }

  function choose(key) {
    const option = sizes.get(key);
    const blocked = option.getAttribute("blockClick");
    if (blocked !== null && key !== base && validate({ size: key }))
      throw Error("Niedostępny rozmiar");
    try {
      if (blocked !== null) option.removeAttribute("blockClick");
      option.click();
    } finally {
      if (blocked !== null) option.setAttribute("blockClick", blocked);
    }
    if (current() !== key) throw Error("NI nie zastosował rozmiaru");
  }

  function resize({ w, h }) {
    const key = profile({ w, h });
    if (current() !== base) choose(base);
    const original = res.DATA[key],
      temporary = { w, h };
    e.widgetManager.updateWidgetSizeByResolution(key);
    try {
      res.DATA[key] = temporary;
      e.resolution.setResolution(key, true);
    } finally {
      if (res.DATA[key] === temporary) res.DATA[key] = original;
    }
    const size = e.resolution.getResolutionData();
    if (size.w !== w || size.h !== h) throw Error("NI nie przyjął wymiarów");
    const style = {
      position: "absolute",
      width: w + "px",
      height: h + "px",
      left: "50%",
      top: "50%",
      marginLeft: -w / 2 + "px",
      marginTop: -h / 2 + "px",
    };
    e.interface.get$interfaceLayer().css({ ...style });
    e.interface.get$dropToDeleteWidgetLayer().css({ ...style });
    e.widgetManager.resizeAllWidgetInSettings();
    e.widgetManager.rebuildWidgetButtons();
    e.onResize();
    const map = e.interface.get$gameLayer()[0];
    if (!map.clientWidth || !map.clientHeight)
      throw Error("Brak miejsca na mapę");
  }

  let applied;
  function owns() {
    const { w, h } = e.resolution.getResolutionData();
    return (
      applied && current() === applied.key && w === applied.w && h === applied.h
    );
  }
  function reset() {
    if (owns()) choose(base);
    applied = null;
  }

  function toggle(cfg) {
    const size = e.resolution.getResolutionData();
    const { w, h } = dimensions(cfg);
    if (owns() || (size.w === w && size.h === h)) {
      choose(base);
      applied = null;
      return;
    }
    const error = validate(cfg);
    if (error) {
      page.message(error);
      return;
    }
    if (!mode.isTurnOn()) {
      checkbox.checked = true;
      checkbox.dispatchEvent(new Event("change", { bubbles: true }));
      if (!mode.isTurnOn())
        throw Error("Nie udało się włączyć trybu okienkowego");
    }
    try {
      if (cfg.size === custom) resize({ w, h });
      else choose(cfg.size);
      applied = { key: current(), w, h, size: cfg.size };
    } catch (error) {
      if (current() !== base) choose(base);
      throw error;
    }
  }
  function fit() {
    if (!owns()) return;
    try {
      if (validate(applied)) reset();
    } catch {
      page.message("Przywróć domyślny rozmiar w ustawieniach NI.");
    }
  }
  return { first, choices, validate, toggle, reset, fit };
}
