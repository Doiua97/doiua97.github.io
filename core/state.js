export function storage(read, write) {
  const prefix = "doiua-addons.dev.";
  return {
    get(name, fallback = {}) {
      const raw = read(prefix + name, null);
      if (typeof raw !== "string") return fallback;
      try {
        return JSON.parse(raw) ?? fallback;
      } catch {
        return fallback;
      }
    },
    set(name, value) {
      write(prefix + name, JSON.stringify(value));
    },
  };
}

export function createModule(entry, store, notify) {
  const { id } = entry.meta;
  const flag = "enabled." + id;
  const key = "config." + id;
  let run = null,
    view = null,
    viewHost = null,
    task = null,
    wanted = false;
  const state = {
    ...entry,
    active: false,
    busy: false,
    blocked: false,
    error: "",
    toggle,
    configure,
    close,
    restore,
  };

  function context({ signal }) {
    return {
      signal,
      load: () => store.get(key),
      save(data) {
        signal.throwIfAborted();
        store.set(key, data);
      },
    };
  }

  function fail(phase) {
    state.error = "Błąd " + phase + ".";
    console.warn("[DA]", id, state.error);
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
    const current = (view = new AbortController());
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

  function toggle(on, persist = true) {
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
      if (store.get(flag, false) === true) return toggle(true, false);
    } catch {
      fail("odczytu");
      notify();
    }
  }
  return state;
}
