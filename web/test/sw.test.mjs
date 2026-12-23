// The service worker (src/sw.js), run as it is in a vm context with mocked self, caches, fetch
// and Request. The build replaces __ID__, __BUILD__ and __SHELL__; here __SHELL__ is a global
// and the other two stay in the cache names, so the file runs unchanged and Node's coverage
// counts its lines in web/lcov.info.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const swPath = fileURLToPath(new URL("../src/sw.js", import.meta.url));
const code = readFileSync(swPath, "utf8");
const PREFIX = "calmcampus-__ID__-";
const CACHE = `${PREFIX}__BUILD__`;
const SHELL = ["./", "index.html", "app.js"];
const ORIGIN = "https://uni.example";
const flush = () => new Promise((r) => setImmediate(r));

/** Loads sw.js with the given caches and fetch; returns its listeners and what it called. */
function load({ caches, fetch = async () => { throw new Error("no network in this test"); } }) {
  const listeners = {};
  const calls = [];
  const self = {
    location: { origin: ORIGIN },
    addEventListener: (type, fn) => { listeners[type] = fn; },
    skipWaiting: async () => { calls.push("skipWaiting"); },
    clients: { claim: async () => { calls.push("claim"); } },
  };
  class Request { constructor(url, init = {}) { this.url = url; this.cache = init.cache; } }
  const context = vm.createContext({ self, caches, fetch, Request, URL, __SHELL__: SHELL });
  new vm.Script(code, { filename: swPath }).runInContext(context);
  return { listeners, calls };
}

/** Runs a fetch event: the promise given to respondWith, or null when the worker lets it pass. */
function fetchEvent(listeners, request) {
  let responded = null;
  listeners.fetch({ request, respondWith: (p) => { responded = p; } });
  return responded;
}

const get = (url) => ({ method: "GET", url });
const response = (ok, body) => ({ ok, body, clone() { return { ...this, copy: true }; } });

test("sw.js: install caches the shell with cache: reload, then skips waiting", async () => {
  const added = [];
  const opened = [];
  const caches = { open: async (name) => { opened.push(name); return { addAll: async (reqs) => { added.push(...reqs); } }; } };
  const { listeners, calls } = load({ caches });
  let wait;
  listeners.install({ waitUntil: (p) => { wait = p; } });
  await wait;
  assert.deepEqual(opened, [CACHE]);
  assert.deepEqual(added.map((r) => [r.url, r.cache]), SHELL.map((u) => [u, "reload"]));
  assert.deepEqual(calls, ["skipWaiting"]);
});

test("sw.js: activate deletes only this folder's old caches, then claims the clients", async () => {
  const deleted = [];
  const keys = [`${PREFIX}old-build`, CACHE, "calmcampus-epfl-1", "someone-else"];
  const caches = { keys: async () => keys, delete: async (k) => { deleted.push(k); return true; } };
  const { listeners, calls } = load({ caches });
  let wait;
  listeners.activate({ waitUntil: (p) => { wait = p; } });
  await wait;
  assert.deepEqual(deleted, [`${PREFIX}old-build`]);
  assert.deepEqual(calls, ["claim"]);
});

test("sw.js: fetch leaves other methods and other origins alone", () => {
  const { listeners } = load({ caches: {} });
  assert.equal(fetchEvent(listeners, { method: "POST", url: `${ORIGIN}/app.js` }), null);
  assert.equal(fetchEvent(listeners, get("https://elsewhere.example/app.js")), null);
});

test("sw.js: fetch answers from the cache when it can", async () => {
  const hit = response(true, "cached");
  let fetched = 0;
  const caches = { match: async () => hit };
  const { listeners } = load({ caches, fetch: async () => { fetched++; return response(true, "net"); } });
  assert.equal(await fetchEvent(listeners, get(`${ORIGIN}/app.js`)), hit);
  assert.equal(fetched, 0);
});

test("sw.js: on a miss it fetches, returns the response and caches a copy of an ok one", async () => {
  const put = [];
  const caches = { match: async () => undefined, open: async (name) => ({ put: async (req, res) => { put.push([name, req.url, res.body, res.copy]); } }) };
  const ok = response(true, "fresh");
  const { listeners } = load({ caches, fetch: async () => ok });
  const req = get(`${ORIGIN}/i18n/fr.json`);
  assert.equal(await fetchEvent(listeners, req), ok);
  await flush();
  assert.deepEqual(put, [[CACHE, req.url, "fresh", true]]);

  put.length = 0;
  const missing = response(false, "404");
  const again = load({ caches, fetch: async () => missing });
  assert.equal(await fetchEvent(again.listeners, req), missing);
  await flush();
  assert.deepEqual(put, [], "a response that is not ok is not cached");
});

test("sw.js: a failed cache write (for example over quota) does not break the response", async () => {
  const unhandled = [];
  const onUnhandled = (e) => unhandled.push(e);
  process.on("unhandledRejection", onUnhandled);
  try {
    const ok = response(true, "fresh");
    for (const caches of [
      { match: async () => undefined, open: async () => ({ put: async () => { throw new Error("QuotaExceededError"); } }) },
      { match: async () => undefined, open: async () => { throw new Error("cache storage unavailable"); } },
    ]) {
      const { listeners } = load({ caches, fetch: async () => ok });
      assert.equal(await fetchEvent(listeners, get(`${ORIGIN}/app.js`)), ok);
      await flush();
    }
    await flush();
    assert.deepEqual(unhandled, []);
  } finally {
    process.off("unhandledRejection", onUnhandled);
  }
});

test("sw.js: without a connection it falls back to the cached index.html", async () => {
  const shell = response(true, "shell");
  const asked = [];
  const caches = { match: async (r) => { asked.push(typeof r === "string" ? r : r.url); return r === "index.html" ? shell : undefined; } };
  const { listeners } = load({ caches, fetch: async () => { throw new TypeError("Failed to fetch"); } });
  assert.equal(await fetchEvent(listeners, get(`${ORIGIN}/#/history`)), shell);
  assert.deepEqual(asked, [`${ORIGIN}/#/history`, "index.html"]);
});
