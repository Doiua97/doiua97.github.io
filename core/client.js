export let page = globalThis.window ?? {};
export function setClient(client) {
  page = client;
}

export function intercept(target, name, handler) {
  const previous = target[name];
  if (typeof previous !== "function") throw Error("Brak metody NI " + name);
  const own = Object.getOwnPropertyDescriptor(target, name);
  function wrapper(...args) {
    return handler
      ? handler(previous.bind(this), ...args)
      : previous.apply(this, args);
  }
  target[name] = wrapper;
  return () => {
    handler = null;
    if (target[name] !== wrapper) return;
    if (own) Object.defineProperty(target, name, own);
    else delete target[name];
  };
}

export function ready(callback) {
  let timer,
    event,
    api,
    done = false;
  const end = Date.now() + 120000;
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
    if (
      e?.interfaceStart &&
      e.allInit &&
      e.widgetManager?.getWidgetLoaded?.() &&
      e.settings &&
      page.API?.Templates &&
      page.jQuery
    ) {
      clean();
      callback(e);
      return;
    }
    if (
      !event &&
      page.API?.addCallbackToEvent &&
      e?.apiData?.AFTER_INTERFACE_START != null
    ) {
      api = page.API;
      event = e.apiData.AFTER_INTERFACE_START;
      api.addCallbackToEvent(event, wake);
    }
    timer = setTimeout(check, event ? 1000 : 300);
  }
  window.addEventListener("pagehide", leave);
  check();
}
