const express = require("express");

const router = express.Router();

const VIEWER_TTL_MS = 45 * 1000;
const activeViewers = new Map();

function pruneStaleViewers(now = Date.now()) {
  for (const [viewerId, lastSeen] of activeViewers.entries()) {
    if (now - lastSeen > VIEWER_TTL_MS) {
      activeViewers.delete(viewerId);
    }
  }
}

function extractViewerId(req) {
  let body = req.body;

  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = { viewerId: body.trim() };
    }
  }

  if (body && typeof body.viewerId === "string" && body.viewerId.trim()) {
    return body.viewerId.trim().slice(0, 128);
  }

  const fallbackIp = req.ip || req.headers["x-forwarded-for"] || "unknown";
  const fallbackUa = req.headers["user-agent"] || "unknown";
  return `${fallbackIp}:${fallbackUa}`.slice(0, 128);
}

router.get("/", (req, res) => {
  pruneStaleViewers();
  res.json({ count: activeViewers.size });
});

router.post("/heartbeat", (req, res) => {
  const now = Date.now();
  const viewerId = extractViewerId(req);

  activeViewers.set(viewerId, now);
  pruneStaleViewers(now);

  res.json({ count: activeViewers.size });
});

router.post("/leave", express.text({ type: "*/*" }), (req, res) => {
  const now = Date.now();
  const viewerId = extractViewerId(req);

  activeViewers.delete(viewerId);
  pruneStaleViewers(now);

  res.json({ count: activeViewers.size });
});

module.exports = router;
