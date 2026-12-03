const express = require("express");
const SiteStats = require("../models/SiteStats.model");

const router = express.Router();

const VIEWER_TTL_MS = 45 * 1000;
const MAX_RECORDED_SESSIONS = 10000;
const activeViewers = new Map();
const recordedSessions = new Set();
let fallbackTotalVisits = 1;

function pruneStaleViewers(now = Date.now()) {
  for (const [viewerId, lastSeen] of activeViewers.entries()) {
    if (now - lastSeen > VIEWER_TTL_MS) {
      activeViewers.delete(viewerId);
    }
  }
}

function trackSessionVisit(viewerId) {
  if (recordedSessions.has(viewerId)) {
    return false;
  }

  if (recordedSessions.size >= MAX_RECORDED_SESSIONS) {
    recordedSessions.clear();
  }

  recordedSessions.add(viewerId);
  return true;
}

function extractViewerPayload(req) {
  let body = req.body;

  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = { viewerId: body.trim() };
    }
  }

  const rawId =
    body && typeof body.viewerId === "string" && body.viewerId.trim()
      ? body.viewerId.trim().slice(0, 128)
      : `${req.ip || req.headers["x-forwarded-for"] || "unknown"}:${
          req.headers["user-agent"] || "unknown"
        }`.slice(0, 128);

  const hasExplicitFlag = body && typeof body.isNewVisit === "boolean";
  const isNewVisit = hasExplicitFlag ? body.isNewVisit : null;

  return { viewerId: rawId, isNewVisit };
}

async function getTotalVisits(increment = false) {
  try {
    if (increment) {
      const updated = await SiteStats.findOneAndUpdate(
        { key: "global" },
        { $inc: { totalVisits: 1 } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      fallbackTotalVisits = Math.max(fallbackTotalVisits, updated.totalVisits || 1);
      return updated.totalVisits || 1;
    }

    const stats = await SiteStats.findOne({ key: "global" }).lean();
    if (stats && typeof stats.totalVisits === "number") {
      fallbackTotalVisits = Math.max(fallbackTotalVisits, stats.totalVisits, 1);
      return Math.max(stats.totalVisits, 1);
    }

    const seeded = await SiteStats.findOneAndUpdate(
      { key: "global" },
      { $setOnInsert: { key: "global", totalVisits: 1 } },
      { upsert: true, new: true }
    );
    return Math.max(seeded?.totalVisits || 1, 1);
  } catch (err) {
    if (increment) {
      fallbackTotalVisits += 1;
    }
    return Math.max(fallbackTotalVisits, activeViewers.size, 1);
  }
}

router.get("/", async (req, res) => {
  pruneStaleViewers();
  const totalVisits = await getTotalVisits(false);
  const count = Math.max(totalVisits, activeViewers.size, 1);
  res.json({
    count,
    totalVisits: count,
    liveCount: activeViewers.size,
  });
});

router.post("/heartbeat", async (req, res) => {
  const now = Date.now();
  const { viewerId, isNewVisit } = extractViewerPayload(req);

  activeViewers.set(viewerId, now);
  pruneStaleViewers(now);

  const isFirstServerSighting = trackSessionVisit(viewerId);
  const shouldIncrement =
    isNewVisit === true ? isFirstServerSighting : isNewVisit === null && isFirstServerSighting;

  const totalVisits = await getTotalVisits(shouldIncrement);
  const count = Math.max(totalVisits, activeViewers.size, 1);

  res.json({
    count,
    totalVisits: count,
    liveCount: activeViewers.size,
  });
});

router.post("/leave", express.text({ type: "*/*" }), async (req, res) => {
  const now = Date.now();
  const { viewerId } = extractViewerPayload(req);

  activeViewers.delete(viewerId);
  pruneStaleViewers(now);

  const totalVisits = await getTotalVisits(false);
  const count = Math.max(totalVisits, activeViewers.size, 1);

  res.json({
    count,
    totalVisits: count,
    liveCount: activeViewers.size,
  });
});

module.exports = router;
