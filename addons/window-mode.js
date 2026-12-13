import { page } from "../core/client.js";
import { addControl } from "../core/controls.js";
import { openConfig } from "../core/events.js";
import { shortcut, valid, owner, id, label } from "./window-mode/shortcut.js";
import { resolutions, custom } from "./window-mode/resolution.js";
import {
  box,
  el,
  field,
  button,
  select,
  notice,
  section,
  setting,
} from "../ui/index.js";

export const meta = {
  id: "window-mode",
  name: "Tryb okienkowy",
  description: "Przełączanie rozmiaru okna gry.",
  category: "interface",
  version: "0.2.0",
};

let running;
const changes = new EventTarget();
const refresh = () => changes.dispatchEvent(new Event("change"));

function read(ctx, menu) {
  let saved = ctx.load();
  if (!Object.keys(saved).length)
    saved = page.API.Storage?.get("windowModeBind", {}) || {};
  const key = typeof saved.key === "string" ? page.correctKey(saved.key) : "";
  const { w, h } = saved;
  const known = menu.choices.some(([id]) => id === saved.size);
  const usable =
    saved.size !== custom ||
    [w, h].every((n) => Number.isSafeInteger(n) && n > 0);
  return {
    size: known && usable ? saved.size : menu.first,
    w,
    h,
    key: valid(key) ? key : "",
  };
}
function controls({ menu, cfg, save, capture, cleanup }, signal) {
  const $ = page.jQuery;
  const tpl = (name) => page.API.Templates.get(name);
  const value = $('<span class="hot-key-value">');
  const sizes = $('<div class="menu">').css({
    width: "145px",
    margin: "3px auto",
  });
  const edit = tpl("button")
    .addClass("small green")
    .append(tpl("add-bck").addClass("edit"));
  edit.tip(page._t("edit_hotkey_char"));
  const click = (event) => {
    event.stopPropagation();
    capture();
  };
  edit.on("click", click);
  cleanup.push(() => edit.off("click", click));
  const row = $('<div class="normal-tr" data-hotkey="wm-bind">').append(
    $("<div>").text("–"),
    $("<div>").append($("<span>").text(label), sizes),
    $("<div>").append(value),
    $("<div>").append(edit),
  );
  const element = $('<div class="opt-hotkey">').append(row);
  function sync() {
    const used = owner(cfg.key);
    value.text(cfg.key || page._t("none")).toggleClass("text-red", !!used);
    value.attr("title", used ? "Zajęty przez " + page._t(used) : "");
    sizes.setOptionWithoutCallbackByValue(cfg.size);
    sizes.attr("title", cfg.size === custom ? cfg.w + " × " + cfg.h : "");
  }
  sizes.createMenu(
    menu.choices.map(([val, text]) => ({ text, val })),
    false,
    (size) => {
      if (signal.aborted) return;
      if (size === custom) {
        sync();
        running.editCustom = true;
        openConfig.dispatchEvent(new CustomEvent("open", { detail: meta.id }));
        return;
      }
      try {
        save({ ...cfg, size });
      } catch {
        sync();
        page.message("Nie udało się zapisać ustawień.");
      }
    },
  );
  sizes.find(".bck").css({ width: "100%", margin: 0 });
  cleanup.push(
    addControl({
      group: "wm-interface",
      label: "Interfejs",
      id,
      element,
      keywords: "interfejs tryb okienkowy rozmiar skrót skrot bind",
      refresh: sync,
    }),
  );
  cleanup.push(() => sizes.triggerHandler("close"));
  changes.addEventListener("change", sync, { signal });
}

export function start(ctx) {
  const e = page.Engine;
  if (e.mobile || !e.windowMode) throw Error("Brak trybu okienkowego NI");
  if (page[Symbol.for("margo.windowModeBind")]) {
    page.message("Wyłącz osobny skrypt Tryb okienkowy i odśwież grę.");
    throw Error("Wykryto osobny skrypt");
  }
  const menu = resolutions(e);
  const cfg = read(ctx, menu);
  const cleanup = [];
  const { signal } = ctx;
  function save(next) {
    ctx.save(next);
    Object.assign(cfg, next);
    refresh();
  }
  running = { menu, cfg, save, cleanup };
  running.capture = shortcut({
    cfg,
    signal,
    save,
    refresh,
    toggle: menu.toggle,
    cleanup,
  });
  controls(running, signal);
  window.addEventListener("resize", menu.fit, { signal });
  const observer = new ResizeObserver(menu.fit);
  cleanup.push(() => observer.disconnect(), menu.reset);
  observer.observe(document.body);
  save(cfg);
}

export function stop() {
  const previous = running;
  running = null;
  const errors = [];
  for (const release of previous?.cleanup.reverse() ?? []) {
    try {
      release();
    } catch (error) {
      errors.push(error);
    }
  }
  refresh();
  if (errors.length) throw new AggregateError(errors);
}

export function config(ctx, host) {
  const menu = running?.menu ?? resolutions(page.Engine);
  let cfg = read(ctx, menu);
  const input = (name, n) => {
    const { root, input } = field(name, n ?? "", "number");
    input.min = "1";
    input.step = "1";
    return { input, root: box("", el("strong", "", name), root) };
  };
  const width = input("Szerokość (px)", cfg.w);
  const height = input("Wysokość (px)", cfg.h);
  const dimensions = box("da-form-row da-dimensions", width.root, height.root);
  const key = el("kbd", "da-key");
  const edit = button("Zmień", () => running?.capture());
  const info = box("");
  const sizes = select("Rozmiar okna gry", menu.choices, cfg.size, show);
  if (running?.editCustom) {
    sizes.value = custom;
    running.editCustom = false;
  }
  function show() {
    dimensions.hidden = sizes.value !== custom;
    const used = owner(cfg.key);
    key.textContent = cfg.key || "Brak";
    key.classList.toggle("error", !!used);
    edit.disabled = !running;
    info.replaceChildren(
      notice(
        used
          ? "Skrót zajęty przez " + page._t(used) + "."
          : running
            ? "Okno NI zapisuje skrót od razu."
            : "Włącz dodatek, aby przypisać skrót w oknie NI.",
        !!used,
      ),
    );
  }
  function sync() {
    const next = read(ctx, menu);
    if (cfg.size !== next.size) sizes.value = next.size;
    cfg = next;
    show();
  }
  function back() {
    host.dispatchEvent(new Event("da-back"));
  }
  function save() {
    const next = { ...cfg, size: sizes.value };
    if (next.size === custom) {
      next.w = width.input.valueAsNumber;
      next.h = height.input.valueAsNumber;
      const error = menu.validate(next);
      if (error) {
        info.replaceChildren(notice(error, true));
        info.scrollIntoView({ block: "nearest" });
        return;
      }
    }
    try {
      if (running) running.save(next);
      else ctx.save(next);
      back();
    } catch {
      info.replaceChildren(notice("Nie udało się zapisać ustawień.", true));
    }
  }
  const card = section(
    setting("Rozmiar okna gry", "Rozdzielczość po przełączeniu.", sizes),
    dimensions,
    setting(
      "Skrót klawiszowy",
      "Przełącza tryb okienkowy.",
      box("da-inline", key, edit),
    ),
  );
  host.append(
    box("da-config-body da-scroll", card, info),
    box(
      "da-config-bottom",
      button("Anuluj", back),
      button("Zapisz", save, "primary"),
    ),
  );
  changes.addEventListener("change", sync, { signal: ctx.signal });
  show();
}
