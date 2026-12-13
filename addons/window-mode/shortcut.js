import { page, intercept } from "../../core/client.js";

export const id = "wm-bind";
export const label = "Tryb okienkowy";

export function owner(key) {
  const keys = page.Engine.hotKeys.hotKeys;
  return key && Object.hasOwn(keys, key) ? keys[key] : null;
}

export function valid(key) {
  const hot = page.Engine.hotKeys;
  return (
    !!key &&
    key !== "9" &&
    hot.checkForbidenChar(key) &&
    (key.length === 1 || hot.getAvailableTagKeys().includes(key))
  );
}

export function shortcut({ cfg, signal, save, refresh, toggle, cleanup }) {
  const e = page.Engine,
    settings = e.settings,
    hot = e.hotKeys;
  const bridge = hot.getSortedHotKeys()[0]?.[1];
  const nativeEdit =
    bridge &&
    settings.getHotKeyRow(bridge)?.children().last().find(".button").first();
  if (!nativeEdit?.length) throw Error("Brak edytora skrótów");
  const send = settings.sendNewValue.bind(settings);
  let session, wait;
  const capturing = (action) =>
    session && e.catchChar === session && action === bridge;
  function setKey(key) {
    save({ ...cfg, key });
  }
  function report() {
    page.message(
      "Nie udało się zmienić skrótu. Sprawdź ustawienia sterowania.",
    );
  }
  function change(key, action, done) {
    if (wait || signal.aborted) return;
    const stamp = setTimeout(() => {
      wait = null;
      session?.close();
      report();
    }, 15000);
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
    () => session?.close(),
  );
  cleanup.push(
    intercept(hot, "checkKey", (check, key, ...args) => {
      if (
        !cfg.key ||
        key !== cfg.key ||
        owner(key) ||
        !e.allInit ||
        e.catchChar ||
        session ||
        document.activeElement?.matches("input,textarea,select") ||
        document.activeElement?.isContentEditable
      )
        return check(key, ...args);
      try {
        toggle(cfg);
      } catch {
        page.message("NI nie zastosował rozmiaru okna.");
      }
    }),
  );
  cleanup.push(
    intercept(hot, "rebuildHotKeys", (rebuild, ...args) => {
      const result = rebuild(...args);
      refresh();
      return result;
    }),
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
        clb2: () => {},
      });
      return false;
    }),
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
    }),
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
