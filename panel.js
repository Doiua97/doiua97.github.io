import {
  el,
  box,
  mount,
  icon,
  iconButton,
  button,
  checkbox,
  toggle,
  navigation,
  search,
  setting,
  section,
  notice,
  badge,
  createWindow,
} from "./ui/index.js";
import { position } from "./ui/position.js";
import { page } from "./core/client.js";

const categories = new Map([
  ["interface", ["Interfejs", "monitor"]],
  ["items", ["Przedmioty", "box"]],
  ["inventory", ["Ekwipunek", "bag"]],
  ["chat", ["Czat", "chat"]],
  ["alerts", ["Powiadomienia", "bell"]],
  ["tools", ["Narzędzia", "tools"]],
]);
const normalize = (text) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("ł", "l");
const image = (meta) =>
  meta.id === "window-mode" ? "window" : categories.get(meta.category)[1];
const count = (n) =>
  n +
  " " +
  (n === 1
    ? "dodatek"
    : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14)
      ? "dodatki"
      : "dodatków");

export function createPanel(modules, store, version, onOpen) {
  const host = el("div");
  host.id = "doiua-addons";
  host.hidden = true;
  host.style.cssText =
    "position:absolute;width:min(620px,100%);height:min(420px,100%);z-index:9;pointer-events:auto";
  const ui = mount(host);
  const { root, body, header, footer } = createWindow(
    "Doiua Addons",
    close,
    "DEV " + version,
  );
  const move = position(host, header, store);
  const sidebar = el("aside", "da-sidebar"),
    content = el("main", "da-content");
  body.append(sidebar, content);
  ui.append(root);
  let view = "all",
    query = "",
    selected = null,
    update;
  const active = () => modules.filter((m) => m.active);
  const group = (id) => modules.filter((m) => m.meta.category === id);
  const isOpen = () => !host.hidden;
  const attach = () =>
    move.attach(page.Engine.interface.get$interfaceLayer()[0]);

  function menu() {
    const nav = (id, name, img, n) =>
      navigation(name, img, n, view === id, () => show(id));
    const n = active().length;
    sidebar.replaceChildren(
      el(
        "nav",
        "da-nav",
        nav("all", "Wszystkie", "grid", modules.length),
        nav("active", "Aktywne", "check", n),
      ),
      box("da-nav-label", "Kategorie"),
      el(
        "nav",
        "da-nav",
        ...[...categories].map(([id, [name, img]]) =>
          nav(id, name, img, group(id).length),
        ),
      ),
      box("da-nav-bottom", nav("settings", "Ustawienia", "settings")),
    );
    footer.replaceChildren(
      box(
        "da-footer-status",
        el("span", "da-dot"),
        el("strong", "", n + " z " + modules.length),
        "aktywnych",
      ),
      button("Aktualizacje", () => show("updates"), "ghost", "history"),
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
    const { meta } = m;
    const text = box(
      "da-row-text",
      el("strong", "da-row-name", meta.name),
      el(
        "span",
        "da-row-desc" + (m.error ? " error" : ""),
        m.error || (m.busy ? "Zmiana stanu…" : meta.description),
      ),
    );
    text.title = m.error || meta.description;
    return box(
      "da-row" + (m.active ? " is-active" : ""),
      box("da-row-icon", icon(image(meta))),
      text,
      box(
        "da-row-controls",
        m.configurable
          ? iconButton("settings", "Konfiguruj " + meta.name, () =>
              configure(m),
            )
          : null,
        switchFor(m),
      ),
    );
  }
  function catalog() {
    const total = el("span", "da-total"),
      list = box("da-list da-scroll");
    const title =
      view === "all"
        ? "Wszystkie dodatki"
        : view === "active"
          ? "Aktywne dodatki"
          : categories.get(view)[0];
    update = () => {
      const keywords = normalize(query).trim().split(/\s+/);
      const rows =
        view === "all" ? modules : view === "active" ? active() : group(view);
      const found = rows.filter(({ meta }) =>
        keywords.every((word) =>
          normalize(
            meta.name +
              " " +
              meta.description +
              " " +
              categories.get(meta.category)[0],
          ).includes(word),
        ),
      );
      total.textContent = count(found.length);
      const sections = [];
      for (const [id, [name]] of categories) {
        const items = found.filter((m) => m.meta.category === id);
        if (items.length)
          sections.push(
            el(
              "section",
              "da-group",
              el("h2", "da-group-title", name),
              box("da-rows", ...items.map(row)),
            ),
          );
      }
      list.replaceChildren(
        ...(sections.length
          ? sections
          : [
              box(
                "da-empty",
                query
                  ? "Brak wyników."
                  : view === "active"
                    ? "Brak aktywnych dodatków."
                    : "Brak dodatków w tej kategorii.",
              ),
            ]),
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
        input,
      ),
      list,
    );
    update();
  }
  function configure(m) {
    selected?.close();
    selected = m;
    const { meta } = m;
    const back = () => show(view, true);
    const title = box("da-config-title");
    const target = box("da-config-host");
    target.addEventListener("da-back", back);
    content.replaceChildren(
      el(
        "header",
        "da-config-head",
        button("Wróć do katalogu", back, "ghost da-back", "arrow"),
        title,
      ),
      target,
    );
    update = () => {
      title.replaceChildren(
        box("da-row-icon", icon(image(meta))),
        box(
          "",
          el("h1", "", meta.name),
          el("p", "", m.error || meta.description),
        ),
        switchFor(m),
      );
      if (m.error && !m.active && !target.childNodes.length)
        target.append(notice(m.error, true));
    };
    update();
    m.configure(target);
  }
  function show(id, keepQuery = false) {
    selected?.close();
    selected = null;
    view = id;
    if (!keepQuery) query = "";
    menu();
    update = null;
    if (view !== "settings" && view !== "updates") return catalog();
    const settings = view === "settings";
    const panel = settings
      ? section(
          setting(
            "Położenie panelu",
            "Przywróć domyślną pozycję.",
            button("Wyśrodkuj", move.reset),
          ),
          setting(
            "Przesuwanie panelu",
            "Zablokuj zmianę położenia.",
            checkbox("Zablokuj", move.locked(), move.lock),
          ),
        )
      : box(
          "da-update-entry",
          el("h2", "", "Doiua Addons · DEV " + version),
          el("p", "", "Zainstalowane dodatki i ich wersje."),
          ...modules.map((m) =>
            box(
              "da-notice",
              badge("v" + m.meta.version),
              m.meta.name + " · " + m.meta.description,
            ),
          ),
        );
    content.replaceChildren(
      box(
        "da-content-head",
        box(
          "da-heading",
          el("h1", "", settings ? "Ustawienia zestawu" : "Aktualizacje"),
        ),
      ),
      box(
        "da-config-body da-scroll",
        panel,
        notice(
          settings
            ? "Ustawienia są wspólne dla postaci w tej instalacji."
            : "Wydania DEV są sprawdzane przy każdym uruchomieniu gry.",
        ),
      ),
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
    "keydown",
  ]) {
    ui.addEventListener(name, (e) => {
      if (name.startsWith("key") && page.Engine.catchChar) return;
      if (name === "keydown" && e.key === "Escape") close();
      if (
        !name.startsWith("key") ||
        e.target.matches("input,select,textarea,[contenteditable]") ||
        ["Escape", "Enter", " "].includes(e.key)
      )
        e.stopPropagation();
    });
  }
  attach();
  return {
    isOpen,
    attach,
    toggle: () => (isOpen() ? close() : open()),
    refresh() {
      if (!isOpen()) return;
      menu();
      update?.();
    },
    configure(id) {
      const m = modules.find((m) => m.meta.id === id && m.configurable);
      if (!m) return;
      if (!isOpen()) open();
      if (["updates", "settings"].includes(view)) show("all");
      configure(m);
    },
  };
}
