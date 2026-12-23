"use strict";

// Receives client telemetry from the browser and prints one line per entry
// so it shows up in the Vercel project's Runtime Logs (filter by "bibo-log").
const MAX_BODY = 16 * 1024;
const MAX_ENTRIES = 25;
const TYPES = new Set(["error", "event", "resource"]);

function clean(value, limit) {
  return String(value ?? "").replace(/[\r\n\t]+/g, " ").slice(0, limit);
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return Promise.resolve(req.body);
  if (typeof req.body === "string") {
    try { return Promise.resolve(JSON.parse(req.body)); } catch { return Promise.resolve(null); }
  }
  return new Promise(resolve => {
    let size = 0;
    const chunks = [];
    req.on("data", chunk => {
      size += chunk.length;
      if (size > MAX_BODY) { resolve(null); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8"))); } catch { resolve(null); }
    });
    req.on("error", () => resolve(null));
  });
}

module.exports = async (req, res) => {
  res.setHeader("cache-control", "no-store");
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.end("Method Not Allowed");
    return;
  }
  const payload = await readBody(req);
  const entries = Array.isArray(payload?.entries) ? payload.entries.slice(0, MAX_ENTRIES) : [];
  if (!entries.length) {
    res.statusCode = 400;
    res.end("Bad Request");
    return;
  }
  const sid = clean(payload?.sid, 64) || "unknown";
  const ua = clean(payload?.ua, 180);
  const screen = clean(payload?.screen, 20);
  const now = new Date().toISOString();
  for (const entry of entries) {
    if (!entry || !TYPES.has(entry.type)) continue;
    const at = Number.isFinite(entry.t) ? new Date(entry.t) : new Date(now);
    let data = "";
    try { data = JSON.stringify(entry.data ?? {}).slice(0, 800); } catch { data = "{}"; }
    console.log(JSON.stringify({
      tag: "bibo-log",
      sid,
      type: entry.type,
      name: clean(entry.name, 80),
      at: at.toISOString(),
      screen,
      data
    }) + " | ua=" + ua);
  }
  res.statusCode = 204;
  res.end();
};
