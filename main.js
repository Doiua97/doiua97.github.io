import { ready, page, intercept, setClient } from "./core/client.js";
import { createModule, storage } from "./core/state.js";
import { registerWidget } from "./core/widget.js";
import { mark } from "./ui/assets.js";
import { createPanel } from "./panel.js";
import { openConfig } from "./core/events.js";

export function boot(catalog, version, { client, read, write }) {
  setClient(client);
  const flag = Symbol.for("doiua-addons.dev");
  if (page[flag] || window.top !== window) return;
  page[flag] = true;
  ready((e) => {
    const store = storage(read, write);
    let sync = () => {};
    const modules = catalog.map((entry) =>
      createModule(entry, store, () => panel.refresh()),
    );
    const panel = createPanel(modules, store, version, () => sync());
    sync = registerWidget({
      id: "doiua-addons",
      title: "Doiua Addons",
      svg: mark,
      toggle: panel.toggle,
      isOpen: panel.isOpen,
    });
    intercept(e.widgetManager, "addWidgetButtons", (build, ...args) => {
      const result = build(...args);
      panel.attach();
      return result;
    });
    openConfig.addEventListener("open", (event) =>
      panel.configure(event.detail),
    );
    for (const m of modules) m.restore();
  });
}
