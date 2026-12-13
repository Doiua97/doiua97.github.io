import css from "./graphite.css?raw";
import { mark, mono, sprite } from "./assets.js";

export function el(tag, classes = "", ...children) {
  const node = document.createElement(tag);
  if (classes) node.className = classes;
  node.append(...children.filter((child) => child != null));
  return node;
}
export const box = (classes, ...children) => el("div", classes, ...children);

export function mount(host) {
  const shadow = host.attachShadow({ mode: "open" });
  const ui = box("da-ui");
  const icons = new DOMParser().parseFromString(sprite, "image/svg+xml");
  shadow.append(
    el("style", "", css),
    document.importNode(icons.documentElement, true),
    ui,
  );
  return ui;
}

export function logo(single = false) {
  const img = el("img", "da-logo");
  img.alt = "DA";
  img.draggable = false;
  img.src = "data:image/svg+xml," + encodeURIComponent(single ? mono : mark);
  return img;
}

export function icon(name) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const ref = document.createElementNS(ns, "use");
  ref.setAttribute("href", "#i-" + name);
  svg.setAttribute("class", "da-icon");
  svg.setAttribute("aria-hidden", "true");
  svg.append(ref);
  return svg;
}

function control(classes, action, ...children) {
  const node = el("button", classes, ...children);
  node.type = "button";
  node.onclick = action;
  return node;
}

export const button = (text, action, style = "", image) =>
  control("da-btn " + style, action, image ? icon(image) : null, text);
export function iconButton(name, label, action, style = "ghost") {
  const node = control("da-icon-btn " + style, action, icon(name));
  node.title = label;
  node.setAttribute("aria-label", label);
  return node;
}

export function toggle(label, checked, change) {
  const node = control("da-switch", () =>
    change(node.getAttribute("aria-checked") !== "true"),
  );
  node.setAttribute("role", "switch");
  node.setAttribute("aria-label", label);
  node.setAttribute("aria-checked", String(checked));
  return node;
}

export function checkbox(label, checked, change) {
  const input = el("input");
  input.type = "checkbox";
  input.checked = checked;
  input.onchange = () => change(input.checked);
  return el("label", "da-check", input, label);
}

export function field(label, value = "", type = "text") {
  const input = el("input");
  input.type = type;
  input.setAttribute("aria-label", label);
  input.autocomplete = "off";
  input.value = value;
  const root = el(
    "label",
    "da-field",
    type === "search" ? icon("search") : null,
    input,
  );
  return { root, input };
}
export function search(label, value, change) {
  const { root, input } = field(label, value, "search");
  input.placeholder = label + "…";
  input.oninput = () => change(input.value);
  return root;
}
export function select(label, choices, value, change) {
  const node = el("select", "da-select");
  node.setAttribute("aria-label", label);
  for (const [id, title] of choices) node.add(new Option(title, id));
  node.value = value;
  node.onchange = () => change(node.value);
  return node;
}
export const badge = (text, style = "") =>
  el("span", "da-badge " + style, text);
export const section = (...rows) => box("da-config-card", ...rows);
export const setting = (title, hint, field) =>
  box(
    "da-form-row",
    box("", el("strong", "", title), hint ? el("p", "", hint) : null),
    field,
  );
export function notice(text, error = false) {
  const node = box(
    "da-notice" + (error ? " error" : ""),
    icon("info"),
    el("span", "", text),
  );
  node.setAttribute("role", error ? "alert" : "status");
  return node;
}
export function navigation(label, image, count, current, action) {
  const node = control(
    "da-nav-btn",
    action,
    icon(image),
    el("span", "da-label", label),
    count != null ? el("span", "da-count", String(count)) : null,
  );
  node.title = label;
  node.setAttribute("aria-label", label);
  node.setAttribute("aria-current", String(current));
  return node;
}
export function tabs(items, current, change) {
  const root = box("da-inline");
  for (const [id, name] of items) {
    const tab = button(
      name,
      () => {
        for (const other of root.children)
          other.setAttribute("aria-pressed", String(other === tab));
        change(id);
      },
      "da-tab",
    );
    tab.setAttribute("aria-pressed", String(id === current));
    root.append(tab);
  }
  return root;
}
export function createWindow(title, close, tag) {
  const header = el(
    "header",
    "da-titlebar",
    box("da-brand", logo(), el("strong", "", title)),
    box(
      "da-title-actions",
      tag ? badge(tag) : null,
      iconButton("close", "Zamknij", close),
    ),
  );
  const body = box("da-body"),
    footer = el("footer", "da-footer");
  const root = el("section", "da-panel", header, body, footer);
  root.setAttribute("aria-label", title);
  root.setAttribute("role", "dialog");
  return { root, header, body, footer };
}
