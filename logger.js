"use strict";

// Client telemetry: batches errors and gameplay events and posts them to /api/log.
// On the Vercel deployment they appear in the project's Runtime Logs as "bibo-log" lines.
// Opened offline from file:// there is no endpoint, so reporting is skipped silently.
const clientLog = (() => {
  const endpoint = /^https?:$/.test(location.protocol) ? "/api/log" : null;
  const MAX_ENTRIES = 80;
  const queue = [];
  const seen = new Map();
  let sent = 0;
  let timer = 0;

  function sessionId() {
    try {
      let id = sessionStorage.getItem("bibo.sid");
      if (!id) {
        id = (crypto.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36)).slice(0, 36);
        sessionStorage.setItem("bibo.sid", id);
      }
      return id;
    } catch {
      return "anon-" + Math.random().toString(36).slice(2);
    }
  }
  const sid = sessionId();

  function flush() {
    clearTimeout(timer);
    timer = 0;
    if (!endpoint || !queue.length) return;
    const body = JSON.stringify({
      sid,
      ua: navigator.userAgent,
      screen: screen.width + "x" + screen.height,
      entries: queue.splice(0, 20)
    });
    try {
      if (navigator.sendBeacon) navigator.sendBeacon(endpoint, new Blob([body], { type: "application/json" }));
      else fetch(endpoint, { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
    } catch { /* Reporting must never break the game. */ }
  }

  function record(type, name, data) {
    if (!endpoint || sent >= MAX_ENTRIES) return;
    sent++;
    queue.push({ t: Date.now(), type, name, data });
    if (type === "error") flush();
    else if (!timer) timer = setTimeout(flush, 400);
  }

  function trim(value, limit) {
    return String(value ?? "").slice(0, limit);
  }

  window.addEventListener("error", event => {
    const target = event.target;
    if (target && target !== window && target.tagName) {
      record("resource", target.tagName.toLowerCase(), {
        src: trim(target.src || target.href || "", 180)
      });
      return;
    }
    const key = trim(event.message, 200);
    const count = (seen.get(key) || 0) + 1;
    seen.set(key, count);
    if (count > 2) return;
    record("error", "window", {
      message: key,
      file: trim(event.filename, 160).split("/").pop(),
      line: event.lineno,
      col: event.colno,
      stack: trim(event.error?.stack || "", 500)
    });
  }, true);

  window.addEventListener("unhandledrejection", event => {
    const reason = event.reason;
    const key = trim(reason?.message || reason, 200);
    const count = (seen.get("p:" + key) || 0) + 1;
    seen.set("p:" + key, count);
    if (count > 2) return;
    record("error", "promise", { message: key, stack: trim(reason?.stack || "", 500) });
  });

  document.addEventListener("visibilitychange", () => { if (document.hidden) flush(); });
  window.addEventListener("pagehide", flush);

  return {
    event: (name, data) => record("event", name, data),
    error: (name, data) => record("error", name, data)
  };
})();
