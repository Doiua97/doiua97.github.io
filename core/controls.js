import { intercept, page } from "./client.js";

const filters = new Set();
let menu;

function findControls(settings) {
  const search = settings
    .getContent()
    .find(".hot-keys-config .search-in-left-column input.search");
  let tab;
  const reset = intercept(settings, "syncSearchValue", (sync, text, source) => {
    if (typeof source?.getHotKeyRow === "function") tab = source;
    return sync(text, source);
  });
  try {
    search.triggerHandler("keyup");
  } finally {
    reset();
  }
  return tab.getMenu();
}

export function addControl({ group, label, id, element, keywords, refresh }) {
  const { settings } = page.Engine;
  if (!menu) {
    menu = findControls(settings);
    intercept(settings, "syncSearchValue", (sync, text, tab) => {
      const result = sync(text, tab);
      for (const filter of filters) filter(text);
      return result;
    });
  }
  function filter(text) {
    const show = String(text || "")
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .every((word) => keywords.includes(word));
    element.toggleClass("opt-filtered", !show);
    menu.showSubgroupInMenu(group, show);
  }
  menu.addToSubgroupContent({
    groupId: "CONTROLS",
    groupName: page._t("settings-group-controls"),
    subgroupId: group,
    subgroupName: label,
    subgroupCallback: refresh,
    elementId: id,
    element: element[0],
  });
  const remove = () => {
    filters.delete(filter);
    menu.removeFromSubgroupContent(group, id, true);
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
