export const release = {"environment":"dev","contract":1,"version":"0.1.1","minInstaller":"0.1.1","modules":{"window-mode":"0.2.0"}};
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// core/client.js
function setClient(client) {
  page = client;
}
function intercept(target, name, handler) {
  const previous = target[name];
  if (typeof previous !== "function") throw Error("Brak metody NI " + name);
  const own = Object.getOwnPropertyDescriptor(target, name);
  function wrapper(...args) {
    return handler ? handler(previous.bind(this), ...args) : previous.apply(this, args);
  }
  target[name] = wrapper;
  return () => {
    handler = null;
    if (target[name] !== wrapper) return;
    if (own) Object.defineProperty(target, name, own);
    else delete target[name];
  };
}
function ready(callback) {
  let timer, event, api, done = false;
  const end = Date.now() + 12e4;
  function clean() {
    done = true;
    clearTimeout(timer);
    if (event) api.removeCallbackFromEvent(event, wake);
    window.removeEventListener("pagehide", leave);
  }
  function leave(e) {
    if (!e.persisted) clean();
  }
  function wake() {
    queueMicrotask(check);
  }
  function check() {
    if (done) return;
    clearTimeout(timer);
    const e = page.Engine;
    if (e?.mobile || Date.now() > end) {
      clean();
      return;
    }
    if (e?.interfaceStart && e.allInit && e.widgetManager?.getWidgetLoaded?.() && e.settings && page.API?.Templates && page.jQuery) {
      clean();
      callback(e);
      return;
    }
    if (!event && page.API?.addCallbackToEvent && e?.apiData?.AFTER_INTERFACE_START != null) {
      api = page.API;
      event = e.apiData.AFTER_INTERFACE_START;
      api.addCallbackToEvent(event, wake);
    }
    timer = setTimeout(check, event ? 1e3 : 300);
  }
  window.addEventListener("pagehide", leave);
  check();
}
var page;
var init_client = __esm({
  "core/client.js"() {
    page = globalThis.window ?? {};
  }
});

// core/controls.js
function findControls(settings) {
  const search2 = settings.getContent().find(".hot-keys-config .search-in-left-column input.search");
  let tab;
  const reset = intercept(settings, "syncSearchValue", (sync, text, source) => {
    if (typeof source?.getHotKeyRow === "function") tab = source;
    return sync(text, source);
  });
  try {
    search2.triggerHandler("keyup");
  } finally {
    reset();
  }
  return tab.getMenu();
}
function addControl({ group, label: label3, id: id2, element, keywords, refresh: refresh2 }) {
  const { settings } = page.Engine;
  if (!menu) {
    menu = findControls(settings);
    intercept(settings, "syncSearchValue", (sync, text, tab) => {
      const result = sync(text, tab);
      for (const filter2 of filters) filter2(text);
      return result;
    });
  }
  function filter(text) {
    const show = String(text || "").toLowerCase().trim().split(/\s+/).every((word) => keywords.includes(word));
    element.toggleClass("opt-filtered", !show);
    menu.showSubgroupInMenu(group, show);
  }
  menu.addToSubgroupContent({
    groupId: "CONTROLS",
    groupName: page._t("settings-group-controls"),
    subgroupId: group,
    subgroupName: label3,
    subgroupCallback: refresh2,
    elementId: id2,
    element: element[0]
  });
  const remove = () => {
    filters.delete(filter);
    menu.removeFromSubgroupContent(group, id2, true);
    element.remove();
  };
  filters.add(filter);
  try {
    filter(menu.getSearchValue());
  } catch (error) {
    remove();
    throw error;
  }
  return remove;
}
var filters, menu;
var init_controls = __esm({
  "core/controls.js"() {
    init_client();
    filters = /* @__PURE__ */ new Set();
  }
});

// ui/assets.js
var mark, mono, sprite;
var init_assets = __esm({
  "ui/assets.js"() {
    mark = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" role="img" aria-label="Doiua Addons">\n  <rect x="1" y="1" width="46" height="46" rx="11" fill="#818cf8"/>\n  <path fill="#101329" fill-rule="evenodd" d="M9 12h8l10 9v6l-10 9H9V12zm5 5v14h1.2l6.8-6v-2l-6.8-6H14z"/>\n  <path fill="#101329" fill-rule="evenodd" d="M23 36 32.5 12h4L46 36h-5.3l-2.2-6h-8l-2.2 6H23zm9.2-10.5h4.6l-2.3-6.3-2.3 6.3z" transform="translate(-2 0)"/>\n</svg>';
    mono = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" role="img" aria-label="Doiua Addons">\n  <rect x="1.5" y="1.5" width="45" height="45" rx="10.5" fill="none" stroke="currentColor" stroke-width="2"/>\n  <path fill="currentColor" fill-rule="evenodd" d="M9 12h8l10 9v6l-10 9H9V12zm5 5v14h1.2l6.8-6v-2l-6.8-6H14z"/>\n  <path fill="currentColor" fill-rule="evenodd" d="M23 36 32.5 12h4L46 36h-5.3l-2.2-6h-8l-2.2 6H23zm9.2-10.5h4.6l-2.3-6.3-2.3 6.3z" transform="translate(-2 0)"/>\n</svg>';
    sprite = '<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">\n  <symbol id="i-grid" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></symbol>\n  <symbol id="i-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></symbol>\n  <symbol id="i-monitor" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/></symbol>\n  <symbol id="i-box" viewBox="0 0 24 24"><path d="m12 3 9 5-9 5-9-5 9-5Zm-9 5v8l9 5 9-5V8m-9 5v8M7.5 5.5l9 5"/></symbol>\n  <symbol id="i-bag" viewBox="0 0 24 24"><rect x="4" y="7" width="16" height="14" rx="2"/><path d="M8 7V5a4 4 0 0 1 8 0v2m-8 7h8"/></symbol>\n  <symbol id="i-chat" viewBox="0 0 24 24"><path d="M20 15a3 3 0 0 1-3 3H9l-5 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3zM8 8h8m-8 5h5"/></symbol>\n  <symbol id="i-bell" viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/></symbol>\n  <symbol id="i-tools" viewBox="0 0 24 24"><path d="M14 6a5 5 0 0 0-6-3l3 3-3 3-3-3a5 5 0 0 0 6 6l8 8a2 2 0 0 0 3-3l-8-8"/></symbol>\n  <symbol id="i-settings" viewBox="0 0 24 24"><path d="m10 3-.7 2.4-2 .9L5 5l-2 3.5 1.8 1.8v2.4L3 14.5 5 18l2.3-.9 2 .9L10 21h4l.7-3 2-.9 2.3.9 2-3.5-1.8-1.8v-2.4L21 8.5 19 5l-2.3 1.3-2-.9L14 3z"/><circle cx="12" cy="12" r="3"/></symbol>\n  <symbol id="i-search" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></symbol>\n  <symbol id="i-close" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></symbol>\n  <symbol id="i-window" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18m-9 3H7v5m5 0h5v-5"/></symbol>\n  <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol>\n  <symbol id="i-info" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></symbol>\n  <symbol id="i-pin" viewBox="0 0 24 24"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/></symbol>\n  <symbol id="i-note" viewBox="0 0 24 24"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8m-8 4h6"/></symbol>\n  <symbol id="i-history" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 1 2.5 6.2M3 5v7h7m2-5v5l4 2"/></symbol>\n  <symbol id="i-arrow" viewBox="0 0 24 24"><path d="m11 5-7 7 7 7M4 12h16"/></symbol>\n  <symbol id="i-refresh" viewBox="0 0 24 24"><path d="M20 7v5h-5M4 17v-5h5M4.6 9a8 8 0 0 1 13.2-3.2L20 8M4 16l2.2 2.2A8 8 0 0 0 19.4 15"/></symbol>\n  <symbol id="i-sliders" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="var(--da-panel)"/><circle cx="15" cy="12" r="2" fill="var(--da-panel)"/><circle cx="10" cy="18" r="2" fill="var(--da-panel)"/></symbol>\n</svg>';
  }
});

// ui/graphite.css?raw
var graphite_default;
var init_graphite = __esm({
  "ui/graphite.css?raw"() {
    graphite_default = '.da-ui,\n.da-theme {\n  color-scheme: dark;\n  --da-bg: #0c0e12;\n  --da-panel: #14171d;\n  --da-sidebar: #101319;\n  --da-surface: #1b2028;\n  --da-hover: #232934;\n  --da-line: #2b313c;\n  --da-text: #f1f3f7;\n  --da-muted: #a1a9b8;\n  --da-subtle: #7f899b;\n  --da-accent: #818cf8;\n  --da-accent-hover: #a5b4fc;\n  --da-accent-bg: #222842;\n  --da-green: #34d399;\n  --da-green-bg: #16392f;\n  --da-danger: #f87171;\n  --da-font: Inter, "Segoe UI", system-ui, sans-serif;\n  --da-mono: "Cascadia Code", Consolas, monospace;\n  --da-radius: 6px;\n  --da-window-radius: 11px;\n  --da-shadow: 0 18px 56px #0007, 0 2px 8px #0005;\n  --da-fast: 130ms ease;\n}\n\n.da-ui {\n  font-family: var(--da-font);\n  color: var(--da-text);\n  font-size: 13px;\n  line-height: 1.4;\n}\n.da-ui *,\n.da-ui *::before,\n.da-ui *::after {\n  box-sizing: border-box;\n}\n.da-ui button,\n.da-ui input,\n.da-ui select {\n  font: inherit;\n  color: inherit;\n}\n.da-ui button {\n  cursor: pointer;\n}\n.da-ui button:disabled {\n  cursor: default;\n  opacity: 0.48;\n}\n.da-ui :is(button, input, select, a):focus-visible {\n  outline: 2px solid var(--da-accent-hover);\n  outline-offset: 2px;\n}\n.da-icon {\n  width: 17px;\n  height: 17px;\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 1.65;\n  stroke-linecap: round;\n  stroke-linejoin: round;\n  flex: none;\n}\n.da-brand {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  white-space: nowrap;\n}\n.da-logo {\n  display: block;\n  width: 30px;\n  height: 30px;\n  flex: none;\n}\n.da-brand strong {\n  font-size: 14px;\n  font-weight: 650;\n  letter-spacing: -0.35px;\n}\n.da-btn,\n.da-icon-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 7px;\n  height: 32px;\n  border: 1px solid var(--da-line);\n  background: var(--da-surface);\n  border-radius: var(--da-radius);\n  font-weight: 550;\n  white-space: nowrap;\n  transition:\n    background var(--da-fast),\n    border-color var(--da-fast),\n    color var(--da-fast);\n}\n.da-btn {\n  padding: 0 12px;\n}\n.da-icon-btn {\n  width: 30px;\n  height: 30px;\n  padding: 0;\n  color: var(--da-muted) !important;\n}\n.da-btn:hover:not(:disabled),\n.da-icon-btn:hover:not(:disabled) {\n  background: var(--da-hover);\n  border-color: #444e61;\n}\n.da-icon-btn:hover:not(:disabled) {\n  color: var(--da-text) !important;\n}\n.da-btn.primary {\n  background: var(--da-accent);\n  border-color: var(--da-accent);\n  color: #101329;\n  font-weight: 650;\n}\n.da-btn.primary:hover:not(:disabled) {\n  background: var(--da-accent-hover);\n  border-color: var(--da-accent-hover);\n}\n.da-btn.ghost,\n.da-icon-btn.ghost {\n  background: transparent;\n  border-color: transparent;\n}\n.da-btn.ghost:hover:not(:disabled),\n.da-icon-btn.ghost:hover:not(:disabled) {\n  background: var(--da-hover);\n  border-color: transparent;\n}\n.da-field {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  height: 32px;\n  padding: 0 10px;\n  color: var(--da-muted);\n  background: var(--da-sidebar);\n  border: 1px solid var(--da-line);\n  border-radius: var(--da-radius);\n}\n.da-field:focus-within {\n  border-color: var(--da-accent);\n}\n.da-field input {\n  border: 0;\n  background: transparent;\n  outline: none !important;\n  padding: 0;\n  width: 100%;\n  min-width: 0;\n  font-size: 12px;\n  color: var(--da-text);\n}\n.da-field input::placeholder {\n  color: var(--da-subtle);\n}\n.da-field .da-icon {\n  width: 15px;\n  height: 15px;\n}\n.da-field input::-webkit-search-cancel-button {\n  cursor: pointer;\n}\n.da-select {\n  height: 32px;\n  border: 1px solid var(--da-line);\n  border-radius: var(--da-radius);\n  background: var(--da-surface);\n  padding: 0 10px;\n  min-width: 0;\n}\n.da-switch {\n  width: 34px;\n  height: 19px;\n  flex: none;\n  border: 1px solid #485263;\n  border-radius: 99px;\n  padding: 0;\n  position: relative;\n  background: #303743;\n  transition:\n    background var(--da-fast),\n    border-color var(--da-fast);\n}\n.da-switch::after {\n  content: "";\n  width: 13px;\n  height: 13px;\n  position: absolute;\n  top: 2px;\n  left: 2px;\n  border-radius: 50%;\n  background: #aeb8c9;\n  transition:\n    transform var(--da-fast),\n    background var(--da-fast);\n}\n.da-switch[aria-checked="true"] {\n  background: var(--da-green);\n  border-color: var(--da-green);\n}\n.da-switch[aria-checked="true"]::after {\n  transform: translateX(15px);\n  background: #10291f;\n}\n.da-switch:hover:not(:disabled) {\n  filter: brightness(1.13);\n}\n.da-badge {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 5px;\n  padding: 2px 6px;\n  border: 1px solid var(--da-line);\n  background: var(--da-surface);\n  color: var(--da-muted);\n  border-radius: 4px;\n  font-size: 10px;\n  font-weight: 550;\n  white-space: nowrap;\n}\n.da-badge.success {\n  color: var(--da-green);\n  background: var(--da-green-bg);\n  border-color: #245247;\n}\n.da-badge.error {\n  color: var(--da-danger);\n  background: #381e26;\n  border-color: #57303a;\n}\n.da-dot {\n  width: 6px;\n  height: 6px;\n  background: var(--da-green);\n  border-radius: 50%;\n  flex: none;\n}\n.da-key {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  min-width: 27px;\n  height: 27px;\n  padding: 0 8px;\n  border: 1px solid #414a59;\n  border-bottom-width: 2px;\n  border-radius: 5px;\n  background: var(--da-sidebar);\n  font: 550 12px var(--da-mono);\n}\n.da-check {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  color: var(--da-text);\n}\n.da-check input {\n  accent-color: var(--da-accent);\n  width: 15px;\n  height: 15px;\n  margin: 0;\n}\n.da-range {\n  accent-color: var(--da-accent);\n  width: 120px;\n}\n.da-scroll {\n  overflow: auto;\n  scrollbar-color: #394251 transparent;\n  scrollbar-width: thin;\n}\n.da-scroll::-webkit-scrollbar {\n  width: 5px;\n  height: 5px;\n}\n.da-scroll::-webkit-scrollbar-thumb {\n  background: #394251;\n  border-radius: 6px;\n}\n@media (prefers-reduced-motion: reduce) {\n  .da-ui * {\n    transition: none !important;\n  }\n}\n\n.da-panel {\n  width: 620px;\n  height: 420px;\n  max-width: 100%;\n  max-height: 100%;\n  display: grid;\n  grid-template-rows: 49px minmax(0, 1fr) 32px;\n  overflow: hidden;\n  background: var(--da-panel);\n  border: 1px solid #343b48;\n  border-radius: var(--da-window-radius);\n  box-shadow: var(--da-shadow);\n  isolation: isolate;\n}\n.da-titlebar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 0 12px;\n  border-bottom: 1px solid var(--da-line);\n  background: var(--da-panel);\n  cursor: grab;\n  user-select: none;\n}\n.da-titlebar:active {\n  cursor: grabbing;\n}\n.da-titlebar .da-brand {\n  gap: 9px;\n}\n.da-titlebar .da-logo {\n  width: 27px;\n  height: 27px;\n}\n.da-titlebar .da-brand strong {\n  font-size: 14px;\n}\n.da-title-actions {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n}\n.da-title-actions .da-badge {\n  font-size: 10px;\n  font-family: var(--da-mono);\n}\n.da-title-actions .da-icon-btn {\n  width: 27px;\n  height: 27px;\n}\n.da-body {\n  display: grid;\n  grid-template-columns: 150px minmax(0, 1fr);\n  min-height: 0;\n}\n.da-sidebar {\n  background: var(--da-sidebar);\n  border-right: 1px solid var(--da-line);\n  padding: 10px 8px 8px;\n  display: flex;\n  flex-direction: column;\n  min-height: 0;\n  overflow: auto;\n  scrollbar-width: thin;\n}\n.da-nav {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n.da-nav-btn {\n  border: 1px solid transparent;\n  background: transparent;\n  display: flex;\n  align-items: center;\n  text-align: left;\n  gap: 8px;\n  width: 100%;\n  min-height: 28px;\n  padding: 4px 7px;\n  border-radius: 5px;\n  color: var(--da-muted) !important;\n  font-size: 11.5px !important;\n  font-weight: 500;\n  transition:\n    background var(--da-fast),\n    color var(--da-fast);\n}\n.da-nav-btn .da-icon {\n  width: 15px;\n  height: 15px;\n}\n.da-nav-btn:hover {\n  background: var(--da-surface);\n  color: var(--da-text) !important;\n}\n.da-nav-btn[aria-current="true"] {\n  background: var(--da-accent-bg);\n  border-color: #343d65;\n  color: var(--da-accent-hover) !important;\n  font-weight: 600;\n}\n.da-nav-btn .da-count {\n  font: 10px var(--da-font);\n  color: var(--da-subtle);\n  margin-left: auto;\n}\n.da-nav-btn[aria-current="true"] .da-count {\n  color: var(--da-accent-hover);\n}\n.da-nav-label {\n  margin: 13px 7px 5px;\n  font-size: 9px;\n  font-weight: 650;\n  text-transform: uppercase;\n  letter-spacing: 1.15px;\n  color: var(--da-subtle);\n}\n.da-nav-bottom {\n  margin-top: auto;\n  padding-top: 6px;\n}\n.da-content {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n  min-height: 0;\n}\n.da-content-head {\n  padding: 13px 14px 10px;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n.da-heading {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n}\n.da-heading h1 {\n  font-size: 17px;\n  line-height: 1.2;\n  margin: 0;\n  letter-spacing: -0.45px;\n  font-weight: 650;\n}\n.da-heading .da-total {\n  font-size: 11px;\n  color: var(--da-muted);\n}\n.da-list {\n  padding: 0 10px 12px 14px;\n  flex: 1;\n  min-height: 0;\n  scrollbar-gutter: stable;\n}\n.da-group + .da-group {\n  margin-top: 10px;\n}\n.da-group-title {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 0 1px;\n  margin: 0 0 6px;\n  color: var(--da-muted);\n  font-weight: 600;\n  font-size: 10px;\n  letter-spacing: 0.3px;\n}\n.da-group-title::after {\n  content: "";\n  flex: 1;\n  height: 1px;\n  background: var(--da-line);\n}\n.da-rows {\n  border: 1px solid var(--da-line);\n  background: var(--da-surface);\n  border-radius: 7px;\n  overflow: hidden;\n}\n.da-row {\n  display: flex;\n  min-height: 48px;\n  align-items: center;\n  padding: 7px 10px;\n  gap: 9px;\n}\n.da-row + .da-row {\n  border-top: 1px solid var(--da-line);\n}\n.da-row-icon {\n  width: 31px;\n  height: 31px;\n  border-radius: 6px;\n  display: grid;\n  place-items: center;\n  color: #b6becd;\n  background: #252b35;\n  border: 1px solid #303846;\n  flex: none;\n}\n.da-row-icon .da-icon {\n  width: 17px;\n  height: 17px;\n}\n.da-row.is-active .da-row-icon,\n.da-config-title:has(.da-switch[aria-checked="true"]) .da-row-icon {\n  color: var(--da-accent-hover);\n  background: #262d49;\n  border-color: #353e65;\n}\n.da-row-text {\n  min-width: 0;\n  flex: 1;\n}\n.da-row-name {\n  display: block;\n  font-size: 12px;\n  line-height: 1.3;\n  font-weight: 620;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.da-row-desc {\n  display: block;\n  font-size: 10.5px;\n  color: var(--da-muted);\n  margin-top: 3px;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.da-row-controls {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  flex: none;\n}\n.da-row-controls .da-icon-btn {\n  width: 27px;\n  height: 27px;\n}\n.da-row-controls .da-icon {\n  width: 15px;\n  height: 15px;\n}\n.da-gear-space {\n  width: 27px;\n}\n.da-footer {\n  border-top: 1px solid var(--da-line);\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  padding: 0 12px;\n  background: var(--da-sidebar);\n  color: var(--da-muted);\n  font-size: 10.5px;\n}\n.da-footer-status {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n.da-footer-status strong {\n  color: var(--da-text);\n  font-weight: 600;\n}\n.da-footer .da-btn {\n  font-size: 10.5px;\n  height: 24px;\n  padding: 0 6px;\n  color: var(--da-muted);\n}\n.da-footer .da-icon {\n  width: 13px;\n  height: 13px;\n}\n.da-empty {\n  border: 1px dashed var(--da-line);\n  border-radius: 7px;\n  color: var(--da-muted);\n  text-align: center;\n  padding: 30px 10px;\n  font-size: 12px;\n}\n.da-config-head {\n  padding: 10px 14px 12px;\n  border-bottom: 1px solid var(--da-line);\n}\n.da-back {\n  padding-left: 0 !important;\n  height: 23px;\n  font-size: 11px !important;\n  color: var(--da-muted) !important;\n  margin-bottom: 7px;\n}\n.da-back .da-icon {\n  width: 14px;\n  height: 14px;\n}\n.da-config-title {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n}\n.da-config-title > div:nth-child(2) {\n  flex: 1;\n  min-width: 0;\n}\n.da-config-title h1 {\n  font-size: 16px;\n  margin: 0;\n  letter-spacing: -0.35px;\n  line-height: 1.3;\n  font-weight: 650;\n}\n.da-config-title p {\n  margin: 3px 0 0;\n  color: var(--da-muted);\n  font-size: 11px;\n}\n.da-config-body {\n  min-height: 0;\n  flex: 1;\n  padding: 12px 14px;\n}\n.da-config-card {\n  background: var(--da-surface);\n  border: 1px solid var(--da-line);\n  border-radius: 7px;\n}\n.da-form-row {\n  min-height: 59px;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 10px 12px;\n}\n.da-form-row + .da-form-row {\n  border-top: 1px solid var(--da-line);\n}\n.da-form-row > div:first-child {\n  flex: 1;\n  min-width: 0;\n}\n.da-form-row label,\n.da-form-row strong {\n  display: block;\n  font-size: 12px;\n  font-weight: 600;\n}\n.da-form-row p {\n  margin: 3px 0 0;\n  color: var(--da-muted);\n  font-size: 10.5px;\n  line-height: 1.35;\n}\n.da-form-row .da-select {\n  width: 139px;\n  font-size: 12px;\n}\n.da-inline {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n.da-inline .da-btn {\n  font-size: 11px;\n}\n.da-notice {\n  display: flex;\n  gap: 7px;\n  align-items: flex-start;\n  margin-top: 10px;\n  font-size: 10.5px;\n  line-height: 1.5;\n  color: var(--da-muted);\n}\n.da-notice .da-icon {\n  width: 14px;\n  height: 14px;\n  color: var(--da-accent-hover);\n  margin-top: 1px;\n}\n.da-config-bottom {\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n  padding: 8px 14px;\n  border-top: 1px solid var(--da-line);\n}\n.da-config-bottom .da-btn {\n  height: 30px;\n  font-size: 11.5px;\n}\n.da-update-entry {\n  border: 1px solid var(--da-line);\n  border-radius: 7px;\n  background: var(--da-surface);\n  padding: 12px;\n}\n.da-update-entry h2 {\n  font-size: 13px;\n  margin: 0 0 8px;\n}\n.da-update-entry p {\n  font-size: 12px;\n  color: var(--da-muted);\n  margin: 0;\n}\n@container (max-width: 570px) {\n  .da-body {\n    grid-template-columns: 40px minmax(0, 1fr);\n  }\n  .da-sidebar {\n    padding: 9px 5px;\n  }\n  .da-nav-btn {\n    justify-content: center;\n    padding: 5px 0;\n  }\n  .da-nav-btn .da-label,\n  .da-nav-btn .da-count,\n  .da-nav-label {\n    display: none;\n  }\n  .da-nav + .da-nav {\n    margin-top: 8px;\n  }\n  .da-content-head,\n  .da-list,\n  .da-config-head,\n  .da-config-body {\n    padding-left: 9px;\n    padding-right: 9px;\n  }\n  .da-row {\n    padding: 7px;\n    gap: 6px;\n  }\n  .da-row-controls {\n    gap: 5px;\n  }\n  .da-row-icon {\n    width: 27px;\n    height: 27px;\n  }\n  .da-row-desc {\n    font-size: 10px;\n  }\n  .da-form-row {\n    flex-wrap: wrap;\n    gap: 7px;\n  }\n  .da-form-row > div:first-child {\n    flex-basis: 100%;\n  }\n}\n\n:host {\n  all: initial;\n  display: block;\n  color-scheme: dark;\n  direction: ltr;\n  pointer-events: auto;\n}\n:host([hidden]),\n.da-ui [hidden] {\n  display: none !important;\n}\n.da-ui {\n  container-type: inline-size;\n  height: 100%;\n  text-align: left;\n}\n.da-panel {\n  box-sizing: border-box;\n  overscroll-behavior: contain;\n}\n.da-titlebar {\n  touch-action: none;\n}\n.da-scroll {\n  overscroll-behavior: contain;\n}\n.da-tab[aria-pressed="true"] {\n  background: var(--da-accent-bg);\n  border-color: #343d65;\n  color: var(--da-accent-hover);\n}\n.da-notice.error,\n.da-notice.error .da-icon,\n.da-key.error {\n  color: var(--da-danger);\n}\n.da-config-host {\n  display: flex;\n  flex: 1;\n  min-height: 0;\n  flex-direction: column;\n}\n.da-dimensions {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 12px;\n}\n.da-dimensions strong {\n  font-size: 11px;\n  color: var(--da-muted);\n}\n.da-dimensions .da-field {\n  margin-top: 4px;\n  display: flex;\n}\n.da-config-card .da-form-row.da-dimensions {\n  display: grid;\n}\n.da-row-text .error {\n  color: var(--da-danger);\n}\n@container (max-width:380px) {\n  .da-badge,\n  .da-row-icon,\n  .da-total {\n    display: none;\n  }\n  .da-footer {\n    padding: 0 6px;\n  }\n  .da-dimensions {\n    grid-template-columns: 1fr;\n  }\n}\n\n.da-config-body:has(.da-dimensions:not([hidden])) {\n  padding-block: 7px;\n  .da-form-row {\n    min-height: 45px;\n    padding-block: 5px;\n  }\n  .da-notice {\n    margin-top: 5px;\n    line-height: 1.3;\n  }\n  .da-dimensions .da-field {\n    margin-top: 2px;\n    height: 28px;\n  }\n  .da-dimensions strong {\n    line-height: 1.2;\n  }\n}\n';
  }
});

// ui/index.js
function el(tag, classes = "", ...children) {
  const node = document.createElement(tag);
  if (classes) node.className = classes;
  node.append(...children.filter((child) => child != null));
  return node;
}
function mount(host) {
  const shadow = host.attachShadow({ mode: "open" });
  const ui = box("da-ui");
  const icons = new DOMParser().parseFromString(sprite, "image/svg+xml");
  shadow.append(
    el("style", "", graphite_default),
    document.importNode(icons.documentElement, true),
    ui
  );
  return ui;
}
function logo(single = false) {
  const img = el("img", "da-logo");
  img.alt = "DA";
  img.draggable = false;
  img.src = "data:image/svg+xml," + encodeURIComponent(single ? mono : mark);
  return img;
}
function icon(name) {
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
function iconButton(name, label3, action, style = "ghost") {
  const node = control("da-icon-btn " + style, action, icon(name));
  node.title = label3;
  node.setAttribute("aria-label", label3);
  return node;
}
function toggle(label3, checked, change) {
  const node = control(
    "da-switch",
    () => change(node.getAttribute("aria-checked") !== "true")
  );
  node.setAttribute("role", "switch");
  node.setAttribute("aria-label", label3);
  node.setAttribute("aria-checked", String(checked));
  return node;
}
function checkbox(label3, checked, change) {
  const input = el("input");
  input.type = "checkbox";
  input.checked = checked;
  input.onchange = () => change(input.checked);
  return el("label", "da-check", input, label3);
}
function field(label3, value = "", type = "text") {
  const input = el("input");
  input.type = type;
  input.setAttribute("aria-label", label3);
  input.autocomplete = "off";
  input.value = value;
  const root = el(
    "label",
    "da-field",
    type === "search" ? icon("search") : null,
    input
  );
  return { root, input };
}
function search(label3, value, change) {
  const { root, input } = field(label3, value, "search");
  input.placeholder = label3 + "…";
  input.oninput = () => change(input.value);
  return root;
}
function select(label3, choices, value, change) {
  const node = el("select", "da-select");
  node.setAttribute("aria-label", label3);
  for (const [id2, title] of choices) node.add(new Option(title, id2));
  node.value = value;
  node.onchange = () => change(node.value);
  return node;
}
function notice(text, error = false) {
  const node = box(
    "da-notice" + (error ? " error" : ""),
    icon("info"),
    el("span", "", text)
  );
  node.setAttribute("role", error ? "alert" : "status");
  return node;
}
function navigation(label3, image2, count2, current, action) {
  const node = control(
    "da-nav-btn",
    action,
    icon(image2),
    el("span", "da-label", label3),
    count2 != null ? el("span", "da-count", String(count2)) : null
  );
  node.title = label3;
  node.setAttribute("aria-label", label3);
  node.setAttribute("aria-current", String(current));
  return node;
}
function createWindow(title, close, tag) {
  const header = el(
    "header",
    "da-titlebar",
    box("da-brand", logo(), el("strong", "", title)),
    box(
      "da-title-actions",
      tag ? badge(tag) : null,
      iconButton("close", "Zamknij", close)
    )
  );
  const body = box("da-body"), footer = el("footer", "da-footer");
  const root = el("section", "da-panel", header, body, footer);
  root.setAttribute("aria-label", title);
  root.setAttribute("role", "dialog");
  return { root, header, body, footer };
}
var box, button, badge, section, setting;
var init_ui = __esm({
  "ui/index.js"() {
    init_graphite();
    init_assets();
    box = (classes, ...children) => el("div", classes, ...children);
    button = (text, action, style = "", image2) => control("da-btn " + style, action, image2 ? icon(image2) : null, text);
    badge = (text, style = "") => el("span", "da-badge " + style, text);
    section = (...rows) => box("da-config-card", ...rows);
    setting = (title, hint, field2) => box(
      "da-form-row",
      box("", el("strong", "", title), hint ? el("p", "", hint) : null),
      field2
    );
  }
});

// core/events.js
var openConfig;
var init_events = __esm({
  "core/events.js"() {
    openConfig = new EventTarget();
  }
});

// addons/window-mode/shortcut.js
function owner(key) {
  const keys = page.Engine.hotKeys.hotKeys;
  return key && Object.hasOwn(keys, key) ? keys[key] : null;
}
function valid(key) {
  const hot = page.Engine.hotKeys;
  return !!key && key !== "9" && hot.checkForbidenChar(key) && (key.length === 1 || hot.getAvailableTagKeys().includes(key));
}
function shortcut({ cfg, signal, save, refresh: refresh2, toggle: toggle2, cleanup }) {
  const e = page.Engine, settings = e.settings, hot = e.hotKeys;
  const bridge = hot.getSortedHotKeys()[0]?.[1];
  const nativeEdit = bridge && settings.getHotKeyRow(bridge)?.children().last().find(".button").first();
  if (!nativeEdit?.length) throw Error("Brak edytora skrótów");
  const send = settings.sendNewValue.bind(settings);
  let session, wait;
  const capturing = (action) => session && e.catchChar === session && action === bridge;
  function setKey(key) {
    save({ ...cfg, key });
  }
  function report() {
    page.message(
      "Nie udało się zmienić skrótu. Sprawdź ustawienia sterowania."
    );
  }
  function change(key, action, done) {
    if (wait || signal.aborted) return;
    const stamp = setTimeout(() => {
      wait = null;
      session?.close();
      report();
    }, 15e3);
    wait = stamp;
    try {
      send(key, action, () => {
        if (signal.aborted || wait !== stamp) return;
        clearTimeout(stamp);
        wait = null;
        try {
          settings.updateHotKeys();
          if (key && owner(key) !== action) report();
          else done();
        } catch {
          report();
        } finally {
          session?.close();
        }
      });
    } catch {
      clearTimeout(stamp);
      wait = null;
      session?.close();
      report();
    }
  }
  cleanup.push(
    () => clearTimeout(wait),
    () => session?.close()
  );
  cleanup.push(
    intercept(hot, "checkKey", (check, key, ...args) => {
      if (!cfg.key || key !== cfg.key || owner(key) || !e.allInit || e.catchChar || session || document.activeElement?.matches("input,textarea,select") || document.activeElement?.isContentEditable)
        return check(key, ...args);
      try {
        toggle2(cfg);
      } catch {
        page.message("NI nie zastosował rozmiaru okna.");
      }
    })
  );
  cleanup.push(
    intercept(hot, "rebuildHotKeys", (rebuild, ...args) => {
      const result = rebuild(...args);
      refresh2();
      return result;
    })
  );
  cleanup.push(
    intercept(settings, "canSendNewValue", (canSend, key, current, action) => {
      if (capturing(action)) {
        if (key === "9") {
          page.mAlert(page._t("char") + " 9 " + page._t("is_forbidden "));
          return false;
        }
        return canSend(key, cfg.key, id);
      }
      if (!cfg.key || key !== cfg.key || current === key || owner(key))
        return canSend(key, current, action);
      if (!canSend(key, current, action)) return false;
      page.confirmWithTwoCallback({
        msg: page._t("overrideHotKey", { "%key%": key, "%old%": label }),
        clb1: () => {
          if (signal.aborted || owner(key) || cfg.key !== key || session)
            return;
          change(key, action, () => {
            if (cfg.key === key) setKey("");
          });
        },
        clb2: () => {
        }
      });
      return false;
    })
  );
  cleanup.push(
    intercept(settings, "sendNewValue", (original, key, action, done) => {
      if (!capturing(action)) return original(key, action, done);
      try {
        if (!key) setKey("");
      } catch {
        report();
      } finally {
        done();
      }
    })
  );
  return function capture() {
    if (signal.aborted || e.catchChar || session || wait) return;
    document.activeElement?.shadowRoot?.activeElement?.blur();
    nativeEdit.triggerHandler("click");
    const dialog = e.catchChar;
    if (!dialog?.wnd) return;
    session = dialog;
    let approved = null;
    const alert = dialog.overrideAlert;
    dialog.overrideAlert = (key) => {
      approved = owner(key);
      alert.call(dialog, key);
    };
    dialog.saveKeyToServerStorage = (key) => {
      if (session !== dialog || signal.aborted || wait) return;
      if (!valid(key)) {
        dialog.close();
        return;
      }
      const used = owner(key);
      if (used && used !== approved) {
        e.catchChar = false;
        dialog.overrideAlert(key);
        return;
      }
      if (used) {
        change(false, used, () => {
          if (session === dialog && !owner(key)) setKey(key);
          else report();
        });
        return;
      }
      try {
        setKey(key);
      } catch {
        report();
      } finally {
        dialog.close();
      }
    };
    dialog.close = () => {
      if (session !== dialog) return;
      session = null;
      page.jQuery(document).off("keydown", dialog.keyDown);
      if (e.catchChar === dialog) e.catchChar = false;
      dialog.wnd?.remove();
    };
    dialog.wnd.setWndOnPeak(true);
  };
}
var id, label;
var init_shortcut = __esm({
  "addons/window-mode/shortcut.js"() {
    init_client();
    id = "wm-bind";
    label = "Tryb okienkowy";
  }
});

// addons/window-mode/resolution.js
function resolutions(e) {
  const res = e.ResolutionData;
  const base = res.KEY._DEFAULT;
  const mode = e.windowMode;
  const native = mode.getContent();
  const options = native.find(".resolution-menu-wrapper .option").toArray();
  const checkbox2 = native.closest(".subgroup-content").find("#settings_WINDOW_MODE_CHECKBOX")[0];
  const sizes = /* @__PURE__ */ new Map();
  for (const option of options) {
    const text = option.querySelector(".text")?.textContent.trim();
    const key = option.getAttribute("value") === "0" ? base : Object.keys(res.RES).find((id2) => res.RES[id2] === text);
    if (key && res.DATA[key]) sizes.set(key, option);
  }
  const presets = [...sizes.keys()].filter((k) => k !== base);
  if (!sizes.has(base) || !presets.length || !checkbox2)
    throw Error("Brak rozdzielczości NI");
  const choices = presets.map((k) => [k, label2(res.DATA[k])]).concat([[custom, "Własny rozmiar"]]);
  const first = presets.includes(res.KEY._920_X_555) ? res.KEY._920_X_555 : presets[0];
  const current = () => e.resolution.getResolutionKey();
  const dimensions = (cfg) => cfg.size === custom ? { w: cfg.w, h: cfg.h } : res.DATA[cfg.size];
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
    return sorted.find((k) => res.DATA[k].w <= w && res.DATA[k].h <= h) ?? sorted.at(-1);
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
    const original = res.DATA[key], temporary = { w, h };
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
      marginTop: -h / 2 + "px"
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
    return applied && current() === applied.key && w === applied.w && h === applied.h;
  }
  function reset() {
    if (owns()) choose(base);
    applied = null;
  }
  function toggle2(cfg) {
    const size = e.resolution.getResolutionData();
    const { w, h } = dimensions(cfg);
    if (owns() || size.w === w && size.h === h) {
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
      checkbox2.checked = true;
      checkbox2.dispatchEvent(new Event("change", { bubbles: true }));
      if (!mode.isTurnOn())
        throw Error("Nie udało się włączyć trybu okienkowego");
    }
    try {
      if (cfg.size === custom) resize({ w, h });
      else choose(cfg.size);
      applied = { key: current(), w, h, size: cfg.size };
    } catch (error2) {
      if (current() !== base) choose(base);
      throw error2;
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
  return { first, choices, validate, toggle: toggle2, reset, fit };
}
var custom, label2;
var init_resolution = __esm({
  "addons/window-mode/resolution.js"() {
    init_client();
    custom = "custom";
    label2 = ({ w, h }) => w + " × " + h;
  }
});

// addons/window-mode.js
var window_mode_exports = {};
__export(window_mode_exports, {
  config: () => config,
  meta: () => meta,
  start: () => start,
  stop: () => stop
});
function read(ctx, menu2) {
  let saved = ctx.load();
  if (!Object.keys(saved).length)
    saved = page.API.Storage?.get("windowModeBind", {}) || {};
  const key = typeof saved.key === "string" ? page.correctKey(saved.key) : "";
  const { w, h } = saved;
  const known = menu2.choices.some(([id2]) => id2 === saved.size);
  const usable = saved.size !== custom || [w, h].every((n) => Number.isSafeInteger(n) && n > 0);
  return {
    size: known && usable ? saved.size : menu2.first,
    w,
    h,
    key: valid(key) ? key : ""
  };
}
function controls({ menu: menu2, cfg, save, capture, cleanup }, signal) {
  const $ = page.jQuery;
  const tpl = (name) => page.API.Templates.get(name);
  const value = $('<span class="hot-key-value">');
  const sizes = $('<div class="menu">').css({
    width: "145px",
    margin: "3px auto"
  });
  const edit = tpl("button").addClass("small green").append(tpl("add-bck").addClass("edit"));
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
    $("<div>").append(edit)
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
    menu2.choices.map(([val, text]) => ({ text, val })),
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
    }
  );
  sizes.find(".bck").css({ width: "100%", margin: 0 });
  cleanup.push(
    addControl({
      group: "wm-interface",
      label: "Interfejs",
      id,
      element,
      keywords: "interfejs tryb okienkowy rozmiar skrót skrot bind",
      refresh: sync
    })
  );
  cleanup.push(() => sizes.triggerHandler("close"));
  changes.addEventListener("change", sync, { signal });
}
function start(ctx) {
  const e = page.Engine;
  if (e.mobile || !e.windowMode) throw Error("Brak trybu okienkowego NI");
  if (page[/* @__PURE__ */ Symbol.for("margo.windowModeBind")]) {
    page.message("Wyłącz osobny skrypt Tryb okienkowy i odśwież grę.");
    throw Error("Wykryto osobny skrypt");
  }
  const menu2 = resolutions(e);
  const cfg = read(ctx, menu2);
  const cleanup = [];
  const { signal } = ctx;
  function save(next) {
    ctx.save(next);
    Object.assign(cfg, next);
    refresh();
  }
  running = { menu: menu2, cfg, save, cleanup };
  running.capture = shortcut({
    cfg,
    signal,
    save,
    refresh,
    toggle: menu2.toggle,
    cleanup
  });
  controls(running, signal);
  window.addEventListener("resize", menu2.fit, { signal });
  const observer = new ResizeObserver(menu2.fit);
  cleanup.push(() => observer.disconnect(), menu2.reset);
  observer.observe(document.body);
  save(cfg);
}
function stop() {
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
function config(ctx, host) {
  const menu2 = running?.menu ?? resolutions(page.Engine);
  let cfg = read(ctx, menu2);
  const input = (name, n) => {
    const { root, input: input2 } = field(name, n ?? "", "number");
    input2.min = "1";
    input2.step = "1";
    return { input: input2, root: box("", el("strong", "", name), root) };
  };
  const width = input("Szerokość (px)", cfg.w);
  const height = input("Wysokość (px)", cfg.h);
  const dimensions = box("da-form-row da-dimensions", width.root, height.root);
  const key = el("kbd", "da-key");
  const edit = button("Zmień", () => running?.capture());
  const info = box("");
  const sizes = select("Rozmiar okna gry", menu2.choices, cfg.size, show);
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
        used ? "Skrót zajęty przez " + page._t(used) + "." : running ? "Okno NI zapisuje skrót od razu." : "Włącz dodatek, aby przypisać skrót w oknie NI.",
        !!used
      )
    );
  }
  function sync() {
    const next = read(ctx, menu2);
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
      const error = menu2.validate(next);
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
      box("da-inline", key, edit)
    )
  );
  host.append(
    box("da-config-body da-scroll", card, info),
    box(
      "da-config-bottom",
      button("Anuluj", back),
      button("Zapisz", save, "primary")
    )
  );
  changes.addEventListener("change", sync, { signal: ctx.signal });
  show();
}
var meta, running, changes, refresh;
var init_window_mode = __esm({
  "addons/window-mode.js"() {
    init_client();
    init_controls();
    init_events();
    init_shortcut();
    init_resolution();
    init_ui();
    meta = {
      id: "window-mode",
      name: "Tryb okienkowy",
      description: "Przełączanie rozmiaru okna gry.",
      category: "interface",
      version: "0.2.0"
    };
    changes = new EventTarget();
    refresh = () => changes.dispatchEvent(new Event("change"));
  }
});

// main.js
init_client();

// core/state.js
function storage(read2, write) {
  const prefix = "doiua-addons.dev.";
  return {
    get(name, fallback = {}) {
      const raw = read2(prefix + name, null);
      if (typeof raw !== "string") return fallback;
      try {
        return JSON.parse(raw) ?? fallback;
      } catch {
        return fallback;
      }
    },
    set(name, value) {
      write(prefix + name, JSON.stringify(value));
    }
  };
}
function createModule(entry, store, notify) {
  const { id: id2 } = entry.meta;
  const flag = "enabled." + id2;
  const key = "config." + id2;
  let run = null, view = null, viewHost = null, task = null, wanted = false;
  const state = {
    ...entry,
    active: false,
    busy: false,
    blocked: false,
    error: "",
    toggle: toggle2,
    configure,
    close,
    restore
  };
  function context({ signal }) {
    return {
      signal,
      load: () => store.get(key),
      save(data) {
        signal.throwIfAborted();
        store.set(key, data);
      }
    };
  }
  function fail(phase) {
    state.error = "Błąd " + phase + ".";
    console.warn("[DA]", id2, state.error);
  }
  function close() {
    view?.abort();
    viewHost?.replaceChildren();
    viewHost = null;
    view = null;
  }
  async function configure(host) {
    close();
    viewHost = host;
    const current = view = new AbortController();
    try {
      const mod = await entry.load();
      if (!current.signal.aborted) await mod.config(context(current), host);
    } catch {
      if (current.signal.aborted) return;
      close();
      fail("konfiguracji");
      host.replaceChildren(state.error);
      notify();
    }
  }
  async function finish() {
    const current = run;
    run = null;
    current.controller.abort();
    state.active = false;
    try {
      await current.mod?.stop?.();
    } catch {
      state.blocked = true;
      wanted = false;
      fail("sprzątania. Odśwież grę");
    }
  }
  async function reconcile() {
    while (!state.blocked) {
      if (run && (!wanted || run.controller.signal.aborted)) {
        await finish();
        continue;
      }
      if (!wanted || run) break;
      const controller = new AbortController();
      run = { controller };
      try {
        run.mod = await entry.load();
        if (controller.signal.aborted) continue;
        await run.mod.start(context(controller));
        if (!controller.signal.aborted) state.active = true;
      } catch {
        if (controller.signal.aborted) continue;
        controller.abort();
        wanted = false;
        close();
        fail(run.mod ? "uruchamiania" : "ładowania");
        try {
          store.set(flag, false);
        } catch {
          fail("zapisu");
        }
      }
    }
    state.busy = false;
    task = null;
    notify();
  }
  function toggle2(on, persist = true) {
    if (state.blocked || wanted === on) return task;
    state.error = "";
    if (persist) {
      try {
        store.set(flag, on);
      } catch {
        fail("zapisu");
        notify();
        return task;
      }
    }
    wanted = on;
    if (!on) {
      run?.controller.abort();
      close();
      state.active = false;
    }
    state.busy = true;
    task ??= Promise.resolve().then(reconcile);
    notify();
    return task;
  }
  function restore() {
    try {
      if (store.get(flag, false) === true) return toggle2(true, false);
    } catch {
      fail("odczytu");
      notify();
    }
  }
  return state;
}

// core/widget.js
init_client();
init_controls();
function registerWidget({ id: id2, title, svg, toggle: toggle2, isOpen, signal }) {
  const {
    widgetManager: manager,
    widgetsData: data,
    serverStorage
  } = page.Engine;
  const $ = page.jQuery;
  signal?.throwIfAborted();
  let own;
  if (manager.getDefaultWidgetSet()[id2])
    throw Error("Zajęty identyfikator widgetu");
  function register() {
    const entries = manager.getDefaultWidgetSet();
    if (entries[id2]) return;
    const saved = serverStorage.get(manager.getPathToHotWidgetVersion());
    manager.addKeyToDefaultWidgetSet(
      id2,
      0,
      data.pos.TOP_LEFT,
      title,
      data.type.GREEN,
      toggle2
    );
    own = entries[id2];
    if (!Object.hasOwn(saved || {}, id2)) {
      const free = manager.getFirstEmptyWidgetSlot();
      if (free)
        Object.assign(entries[id2], {
          default: true,
          index: free.slot,
          pos: free.container
        });
    }
    manager.addElementToWidgetLinkedWithSection(id2, isOpen);
  }
  register();
  const detach = intercept(manager, "initDefaultWidgetSet", (init, ...args) => {
    const result = init(...args);
    register();
    return result;
  });
  const style = document.createElement("style");
  style.textContent = ".widget-button .icon." + CSS.escape(id2) + '{background:url("data:image/svg+xml,' + encodeURIComponent(svg) + '") center/contain no-repeat!important}';
  document.head.append(style);
  const button2 = page.API.Templates.get("widget-button").addClass(
    "from-settings-panel green no-hover"
  );
  manager.set$BtnWidgetSize(button2, manager.getWidgetSize(data.IN_WINDOW));
  button2.find(".icon").addClass(id2);
  manager.addDraggableAndDataAndTip(button2, data.data.WIDGET_KEY, id2, null, {
    tipText: page._t("drag_and_drop_widget")
  });
  const row = $('<div class="normal-tr">').append(
    button2,
    $("<div>").text(title),
    $("<div>").text("—"),
    $("<div>")
  );
  const remove = addControl({
    group: id2 + "-widgets",
    label: title,
    id: id2 + "-widget",
    element: $('<div class="opt-hotkey">').append(row),
    keywords: title.toLowerCase() + " widget widżet panel"
  });
  signal?.addEventListener(
    "abort",
    () => {
      detach();
      remove();
      style.remove();
      const entries = manager.getDefaultWidgetSet();
      if (entries[id2] !== own) return;
      manager.removeElementFromWidgetLinked(id2);
      delete entries[id2];
      manager.rebuildWidgetButtons();
    },
    { once: true }
  );
  manager.rebuildWidgetButtons();
  return () => manager.manageClassOfWidget(id2, isOpen());
}

// main.js
init_assets();

// panel.js
init_ui();

// ui/position.js
function position(host, header, store) {
  let saved = store.get("panel"), drag;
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
      y: e.clientY / scale - host.offsetTop
    };
    header.setPointerCapture(e.pointerId);
  };
  header.onpointermove = (e) => {
    if (!drag || !header.hasPointerCapture(e.pointerId)) return;
    saved = {
      x: Math.round(e.clientX / drag.scale - drag.x),
      y: Math.round(e.clientY / drag.scale - drag.y)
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
    locked: () => !!saved.locked
  };
}

// panel.js
init_client();
var categories = /* @__PURE__ */ new Map([
  ["interface", ["Interfejs", "monitor"]],
  ["items", ["Przedmioty", "box"]],
  ["inventory", ["Ekwipunek", "bag"]],
  ["chat", ["Czat", "chat"]],
  ["alerts", ["Powiadomienia", "bell"]],
  ["tools", ["Narzędzia", "tools"]]
]);
var normalize = (text) => text.toLowerCase().normalize("NFD").replace(new RegExp("\\p{M}", "gu"), "").replaceAll("ł", "l");
var image = (meta2) => meta2.id === "window-mode" ? "window" : categories.get(meta2.category)[1];
var count = (n) => n + " " + (n === 1 ? "dodatek" : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? "dodatki" : "dodatków");
function createPanel(modules, store, version, onOpen) {
  const host = el("div");
  host.id = "doiua-addons";
  host.hidden = true;
  host.style.cssText = "position:absolute;width:min(620px,100%);height:min(420px,100%);z-index:9;pointer-events:auto";
  const ui = mount(host);
  const { root, body, header, footer } = createWindow(
    "Doiua Addons",
    close,
    "DEV " + version
  );
  const move = position(host, header, store);
  const sidebar = el("aside", "da-sidebar"), content = el("main", "da-content");
  body.append(sidebar, content);
  ui.append(root);
  let view = "all", query = "", selected = null, update;
  const active = () => modules.filter((m) => m.active);
  const group = (id2) => modules.filter((m) => m.meta.category === id2);
  const isOpen = () => !host.hidden;
  const attach = () => move.attach(page.Engine.interface.get$interfaceLayer()[0]);
  function menu2() {
    const nav = (id2, name, img, n2) => navigation(name, img, n2, view === id2, () => show(id2));
    const n = active().length;
    sidebar.replaceChildren(
      el(
        "nav",
        "da-nav",
        nav("all", "Wszystkie", "grid", modules.length),
        nav("active", "Aktywne", "check", n)
      ),
      box("da-nav-label", "Kategorie"),
      el(
        "nav",
        "da-nav",
        ...[...categories].map(
          ([id2, [name, img]]) => nav(id2, name, img, group(id2).length)
        )
      ),
      box("da-nav-bottom", nav("settings", "Ustawienia", "settings"))
    );
    footer.replaceChildren(
      box(
        "da-footer-status",
        el("span", "da-dot"),
        el("strong", "", n + " z " + modules.length),
        "aktywnych"
      ),
      button("Aktualizacje", () => show("updates"), "ghost", "history")
    );
  }
  function switchFor(m) {
    const node = toggle(m.meta.name, m.active, () => {
      const next = !m.active && !m.busy;
      if (!next && selected === m) show(view);
      m.toggle(next);
    });
    node.disabled = m.blocked;
    node.setAttribute("aria-busy", String(m.busy));
    if (m.busy) node.title = "Przerwij uruchamianie";
    return node;
  }
  function row(m) {
    const { meta: meta2 } = m;
    const text = box(
      "da-row-text",
      el("strong", "da-row-name", meta2.name),
      el(
        "span",
        "da-row-desc" + (m.error ? " error" : ""),
        m.error || (m.busy ? "Zmiana stanu…" : meta2.description)
      )
    );
    text.title = m.error || meta2.description;
    return box(
      "da-row" + (m.active ? " is-active" : ""),
      box("da-row-icon", icon(image(meta2))),
      text,
      box(
        "da-row-controls",
        m.configurable ? iconButton(
          "settings",
          "Konfiguruj " + meta2.name,
          () => configure(m)
        ) : null,
        switchFor(m)
      )
    );
  }
  function catalog() {
    const total = el("span", "da-total"), list = box("da-list da-scroll");
    const title = view === "all" ? "Wszystkie dodatki" : view === "active" ? "Aktywne dodatki" : categories.get(view)[0];
    update = () => {
      const keywords = normalize(query).trim().split(/\s+/);
      const rows = view === "all" ? modules : view === "active" ? active() : group(view);
      const found = rows.filter(
        ({ meta: meta2 }) => keywords.every(
          (word) => normalize(
            meta2.name + " " + meta2.description + " " + categories.get(meta2.category)[0]
          ).includes(word)
        )
      );
      total.textContent = count(found.length);
      const sections = [];
      for (const [id2, [name]] of categories) {
        const items = found.filter((m) => m.meta.category === id2);
        if (items.length)
          sections.push(
            el(
              "section",
              "da-group",
              el("h2", "da-group-title", name),
              box("da-rows", ...items.map(row))
            )
          );
      }
      list.replaceChildren(
        ...sections.length ? sections : [
          box(
            "da-empty",
            query ? "Brak wyników." : view === "active" ? "Brak aktywnych dodatków." : "Brak dodatków w tej kategorii."
          )
        ]
      );
    };
    const input = search("Szukaj dodatku", query, (value) => {
      query = value;
      update();
    });
    content.replaceChildren(
      box(
        "da-content-head",
        box("da-heading", el("h1", "", title), total),
        input
      ),
      list
    );
    update();
  }
  function configure(m) {
    selected?.close();
    selected = m;
    const { meta: meta2 } = m;
    const back = () => show(view, true);
    const title = box("da-config-title");
    const target = box("da-config-host");
    target.addEventListener("da-back", back);
    content.replaceChildren(
      el(
        "header",
        "da-config-head",
        button("Wróć do katalogu", back, "ghost da-back", "arrow"),
        title
      ),
      target
    );
    update = () => {
      title.replaceChildren(
        box("da-row-icon", icon(image(meta2))),
        box(
          "",
          el("h1", "", meta2.name),
          el("p", "", m.error || meta2.description)
        ),
        switchFor(m)
      );
      if (m.error && !m.active && !target.childNodes.length)
        target.append(notice(m.error, true));
    };
    update();
    m.configure(target);
  }
  function show(id2, keepQuery = false) {
    selected?.close();
    selected = null;
    view = id2;
    if (!keepQuery) query = "";
    menu2();
    update = null;
    if (view !== "settings" && view !== "updates") return catalog();
    const settings = view === "settings";
    const panel = settings ? section(
      setting(
        "Położenie panelu",
        "Przywróć domyślną pozycję.",
        button("Wyśrodkuj", move.reset)
      ),
      setting(
        "Przesuwanie panelu",
        "Zablokuj zmianę położenia.",
        checkbox("Zablokuj", move.locked(), move.lock)
      )
    ) : box(
      "da-update-entry",
      el("h2", "", "Doiua Addons · DEV " + version),
      el("p", "", "Zainstalowane dodatki i ich wersje."),
      ...modules.map(
        (m) => box(
          "da-notice",
          badge("v" + m.meta.version),
          m.meta.name + " · " + m.meta.description
        )
      )
    );
    content.replaceChildren(
      box(
        "da-content-head",
        box(
          "da-heading",
          el("h1", "", settings ? "Ustawienia zestawu" : "Aktualizacje")
        )
      ),
      box(
        "da-config-body da-scroll",
        panel,
        notice(
          settings ? "Ustawienia są wspólne dla postaci w tej instalacji." : "Wydania DEV są sprawdzane przy każdym uruchomieniu gry."
        )
      )
    );
  }
  function close() {
    selected?.close();
    selected = null;
    host.hidden = true;
    onOpen();
  }
  function open() {
    attach();
    host.hidden = false;
    show(view, true);
    move.fit();
    onOpen();
  }
  for (const name of [
    "pointerdown",
    "mousedown",
    "click",
    "dblclick",
    "contextmenu",
    "wheel",
    "keyup",
    "keypress",
    "keydown"
  ]) {
    ui.addEventListener(name, (e) => {
      if (name.startsWith("key") && page.Engine.catchChar) return;
      if (name === "keydown" && e.key === "Escape") close();
      if (!name.startsWith("key") || e.target.matches("input,select,textarea,[contenteditable]") || ["Escape", "Enter", " "].includes(e.key))
        e.stopPropagation();
    });
  }
  attach();
  return {
    isOpen,
    attach,
    toggle: () => isOpen() ? close() : open(),
    refresh() {
      if (!isOpen()) return;
      menu2();
      update?.();
    },
    configure(id2) {
      const m = modules.find((m2) => m2.meta.id === id2 && m2.configurable);
      if (!m) return;
      if (!isOpen()) open();
      if (["updates", "settings"].includes(view)) show("all");
      configure(m);
    }
  };
}

// main.js
init_events();
function boot(catalog, version, { client, read: read2, write }) {
  setClient(client);
  const flag = /* @__PURE__ */ Symbol.for("doiua-addons.dev");
  if (page[flag] || window.top !== window) return;
  page[flag] = true;
  ready((e) => {
    const store = storage(read2, write);
    let sync = () => {
    };
    const modules = catalog.map(
      (entry) => createModule(entry, store, () => panel.refresh())
    );
    const panel = createPanel(modules, store, version, () => sync());
    sync = registerWidget({
      id: "doiua-addons",
      title: "Doiua Addons",
      svg: mark,
      toggle: panel.toggle,
      isOpen: panel.isOpen
    });
    intercept(e.widgetManager, "addWidgetButtons", (build, ...args) => {
      const result = build(...args);
      panel.attach();
      return result;
    });
    openConfig.addEventListener(
      "open",
      (event) => panel.configure(event.detail)
    );
    for (const m of modules) m.restore();
  });
}

// <stdin>
function start2(context) {
  boot([{ meta: { "id": "window-mode", "name": "Tryb okienkowy", "description": "Przełączanie rozmiaru okna gry.", "category": "interface", "version": "0.2.0" }, configurable: true, load: () => Promise.resolve().then(() => (init_window_mode(), window_mode_exports)) }], "0.1.1", context);
}
export {
  start2 as start
};
