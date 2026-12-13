import { intercept, page } from "./client.js";
import { addControl } from "./controls.js";

export function registerWidget({ id, title, svg, toggle, isOpen, signal }) {
  const {
    widgetManager: manager,
    widgetsData: data,
    serverStorage,
  } = page.Engine;
  const $ = page.jQuery;
  signal?.throwIfAborted();
  let own;
  if (manager.getDefaultWidgetSet()[id])
    throw Error("Zajęty identyfikator widgetu");
  function register() {
    const entries = manager.getDefaultWidgetSet();
    if (entries[id]) return;
    const saved = serverStorage.get(manager.getPathToHotWidgetVersion());
    manager.addKeyToDefaultWidgetSet(
      id,
      0,
      data.pos.TOP_LEFT,
      title,
      data.type.GREEN,
      toggle,
    );
    own = entries[id];
    if (!Object.hasOwn(saved || {}, id)) {
      const free = manager.getFirstEmptyWidgetSlot();
      if (free)
        Object.assign(entries[id], {
          default: true,
          index: free.slot,
          pos: free.container,
        });
    }
    manager.addElementToWidgetLinkedWithSection(id, isOpen);
  }
  register();
  const detach = intercept(manager, "initDefaultWidgetSet", (init, ...args) => {
    const result = init(...args);
    register();
    return result;
  });
  const style = document.createElement("style");
  style.textContent =
    ".widget-button .icon." +
    CSS.escape(id) +
    '{background:url("data:image/svg+xml,' +
    encodeURIComponent(svg) +
    '") center/contain no-repeat!important}';
  document.head.append(style);
  const button = page.API.Templates.get("widget-button").addClass(
    "from-settings-panel green no-hover",
  );
  manager.set$BtnWidgetSize(button, manager.getWidgetSize(data.IN_WINDOW));
  button.find(".icon").addClass(id);
  manager.addDraggableAndDataAndTip(button, data.data.WIDGET_KEY, id, null, {
    tipText: page._t("drag_and_drop_widget"),
  });
  const row = $('<div class="normal-tr">').append(
    button,
    $("<div>").text(title),
    $("<div>").text("—"),
    $("<div>"),
  );
  const remove = addControl({
    group: id + "-widgets",
    label: title,
    id: id + "-widget",
    element: $('<div class="opt-hotkey">').append(row),
    keywords: title.toLowerCase() + " widget widżet panel",
  });
  signal?.addEventListener(
    "abort",
    () => {
      detach();
      remove();
      style.remove();
      const entries = manager.getDefaultWidgetSet();
      if (entries[id] !== own) return;
      manager.removeElementFromWidgetLinked(id);
      delete entries[id];
      manager.rebuildWidgetButtons();
    },
    { once: true },
  );
  manager.rebuildWidgetButtons();
  return () => manager.manageClassOfWidget(id, isOpen());
}
