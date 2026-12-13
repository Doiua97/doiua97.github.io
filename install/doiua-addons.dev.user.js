// ==UserScript==
// @name         Doiua Addons DEV
// @namespace    doiua-addons.dev
// @version      0.1.2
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
(async()=>{"use strict";if(window.top!==window||unsafeWindow[Symbol.for("doiua-addons.dev")])return;const p="https://raw.githubusercontent.com/Doiua97/doiua97.github.io/dev/",u=r=>typeof r=="string"&&/^(0|[1-9]\d{0,7})(\.(0|[1-9]\d{0,7})){2}$/.test(r);function m(r){const t=GM_info.script.version;if(!u(t)||!u(r))return!1;const a=t.split(".");return(r.split(".").map((n,i)=>a[i]-n).find(Boolean)??0)>=0}function l(r){const t=p+r;return new Promise((a,n)=>{const i=setTimeout(n,15e3);GM_xmlhttpRequest({method:"GET",url:t,anonymous:!0,redirect:"error",nocache:!0,responseType:"arraybuffer",onerror:n,onabort:n,ontimeout:n,onload(e){clearTimeout(i),e.status===200&&e.finalUrl===t&&e.response?.byteLength?a(e.response):n()}})})}let s="pobieranie manifestu";try{const r=await l("releases/dev/manifest.json?t="+Date.now());s="walidacja manifestu";const t=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(r));if(t.environment!=="dev"||t.contract!==1||!u(t.version)||t.package!=="releases/dev/"+t.version+"/doiua-addons.js"||typeof t.sha256!="string"||!/^[a-f0-9]{64}$/.test(t.sha256)||!t.modules||typeof t.modules!="object"||Array.isArray(t.modules)||!Object.entries(t.modules).every(([e,d])=>/^[a-z][a-z0-9-]*$/.test(e)&&u(d))||(s="zgodność wersji instalatora",!m(t.minInstaller)))throw Error();s="pobieranie wydania";const a=await l(t.package);s="kontrola SHA-256";const n=await crypto.subtle.digest("SHA-256",a);if(Array.from(new Uint8Array(n),e=>e.toString(16).padStart(2,"0")).join("")!==t.sha256)throw Error();s="import ESM (sprawdź CSP)";const i=URL.createObjectURL(new Blob([a],{type:"text/javascript"}));try{const{release:e,start:d}=await import(i);if(s="zgodność pakietu",!["environment","contract","version","minInstaller"].every(o=>e[o]===t[o])||JSON.stringify(e.modules)!==JSON.stringify(t.modules))throw Error();s="start zestawu";const f=o=>{if(typeof o!="string"||!o.startsWith("doiua-addons.dev."))throw Error();return o};d({client:unsafeWindow,read:(o,c)=>GM_getValue(f(o),c),write:(o,c)=>GM_setValue(f(o),c)})}finally{URL.revokeObjectURL(i)}}catch{console.error("[Doiua Addons DEV] Przerwano uruchamianie » "+s)}})();
