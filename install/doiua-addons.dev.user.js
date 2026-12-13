// ==UserScript==
// @name         Doiua Addons DEV
// @namespace    doiua-addons.dev
// @version      0.1.1
// @description  Dodatki do NI Margonem
// @match        https://*.margonem.pl/*
// @exclude      https://www.margonem.pl/*
// @noframes
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @grant        GM_info
// @grant        unsafeWindow
// @connect      raw.githubusercontent.com
// @updateURL    https://raw.githubusercontent.com/Doiua97/doiua97.github.io/dev/install/doiua-addons.dev.user.js
// @downloadURL  https://raw.githubusercontent.com/Doiua97/doiua97.github.io/dev/install/doiua-addons.dev.user.js
// ==/UserScript==

(async () => {
  "use strict";
  if (window.top !== window || unsafeWindow[Symbol.for("doiua-addons.dev")])
    return;
  const root =
    "https://raw.githubusercontent.com/Doiua97/doiua97.github.io/dev/";
  const version = (v) =>
    typeof v === "string" &&
    /^(0|[1-9]\d{0,7})(\.(0|[1-9]\d{0,7})){2}$/.test(v);
  function compatible(min) {
    const current = GM_info.script.version;
    if (!version(current) || !version(min)) return false;
    const parts = current.split(".");
    return (
      (min
        .split(".")
        .map((n, i) => parts[i] - n)
        .find(Boolean) ?? 0) >= 0
    );
  }
  function get(path) {
    const url = root + path;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(reject, 15000);
      GM_xmlhttpRequest({
        method: "GET",
        url,
        anonymous: true,
        redirect: "error",
        nocache: true,
        responseType: "arraybuffer",
        onerror: reject,
        onabort: reject,
        ontimeout: reject,
        onload(r) {
          clearTimeout(timer);
          if (r.status === 200 && r.finalUrl === url && r.response?.byteLength)
            resolve(r.response);
          else reject();
        },
      });
    });
  }
  let stage = "pobieranie manifestu";
  try {
    const bytes = await get("releases/dev/manifest.json?t=" + Date.now());
    stage = "walidacja manifestu";
    const m = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes),
    );
    if (
      m.environment !== "dev" ||
      m.contract !== 1 ||
      !version(m.version) ||
      m.package !== "releases/dev/" + m.version + "/doiua-addons.js" ||
      typeof m.sha256 !== "string" ||
      !/^[a-f0-9]{64}$/.test(m.sha256) ||
      !m.modules ||
      typeof m.modules !== "object" ||
      Array.isArray(m.modules) ||
      !Object.entries(m.modules).every(
        ([k, v]) => /^[a-z][a-z0-9-]*$/.test(k) && version(v),
      )
    )
      throw Error();
    stage = "zgodność wersji instalatora";
    if (!compatible(m.minInstaller)) throw Error();
    stage = "pobieranie wydania";
    const code = await get(m.package);
    stage = "kontrola SHA-256";
    const sum = await crypto.subtle.digest("SHA-256", code);
    if (
      Array.from(new Uint8Array(sum), (b) =>
        b.toString(16).padStart(2, "0"),
      ).join("") !== m.sha256
    )
      throw Error();
    stage = "import ESM (sprawdź CSP)";
    const url = URL.createObjectURL(
      new Blob([code], { type: "text/javascript" }),
    );
    try {
      const { release, start } = await import(url);
      stage = "zgodność pakietu";
      if (
        !["environment", "contract", "version", "minInstaller"].every(
          (k) => release[k] === m[k],
        ) ||
        JSON.stringify(release.modules) !== JSON.stringify(m.modules)
      )
        throw Error();
      stage = "start zestawu";
      const scope = (key) => {
        if (typeof key !== "string" || !key.startsWith("doiua-addons.dev."))
          throw Error();
        return key;
      };
      start({
        client: unsafeWindow,
        read: (key, value) => GM_getValue(scope(key), value),
        write: (key, value) => GM_setValue(scope(key), value),
      });
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    console.error("[Doiua Addons DEV] Przerwano uruchamianie » " + stage);
  }
})();
