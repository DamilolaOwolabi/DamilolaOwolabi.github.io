/**
 * Express app factory (kept separate from index.js so tests can create an
 * app with an in-memory database).
 *
 * Routes
 *   GET   /api/health             liveness check
 *   POST  /api/contact            save a contact form submission
 *   GET   /api/messages           list submissions (needs ADMIN_TOKEN)
 *   PATCH /api/messages/:id/read  mark one as read (needs ADMIN_TOKEN)
 *
 * When ../client/dist exists, the built site is served from the same
 * origin, so one deploy covers both frontend and API.
 */
import { createHash, timingSafeEqual } from "node:crypto";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import { rateLimit } from "./rateLimit.js";
import { validateContact } from "./validate.js";

const here = dirname(fileURLToPath(import.meta.url));

export function createApp({ db, adminToken = process.env.ADMIN_TOKEN, corsOrigins = process.env.CORS_ORIGINS } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1); // correct client IPs behind Render/Railway/Fly proxies
  app.use(express.json({ limit: "20kb" }));

  // Cross-origin access only for the origins you list (e.g. the GitHub Pages site).
  const origins = (corsOrigins ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (origins.length) app.use("/api", cors({ origin: origins }));

  app.get("/api/health", (_req, res) => res.json({ ok: true }));

  app.post("/api/contact", rateLimit(), (req, res) => {
    // Honeypot: bots fill hidden fields. Pretend it worked and store nothing.
    if (typeof req.body?.company === "string" && req.body.company.trim()) {
      return res.status(201).json({ ok: true });
    }

    const result = validateContact(req.body);
    if (!result.ok) {
      return res.status(422).json({ error: "Check the highlighted fields.", fields: result.fields });
    }

    // Store a hash of the IP, not the IP itself.
    const ipHash = req.ip ? createHash("sha256").update(req.ip).digest("hex").slice(0, 16) : null;
    const id = db.save({ ...result.value, ipHash, userAgent: req.get("user-agent")?.slice(0, 300) });
    res.status(201).json({ ok: true, id });
  });

  // Bearer-token check for the admin routes.
  const requireAdmin = (req, res, next) => {
    const given = (req.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
    const ok =
      adminToken &&
      given.length === adminToken.length &&
      timingSafeEqual(Buffer.from(given), Buffer.from(adminToken));
    if (!ok) return res.status(401).json({ error: "Missing or wrong admin token." });
    next();
  };

  app.get("/api/messages", requireAdmin, (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    res.json({ messages: db.list(limit, offset) });
  });

  app.patch("/api/messages/:id/read", requireAdmin, (req, res) => {
    const found = db.markRead(Number(req.params.id));
    res.status(found ? 200 : 404).json({ ok: found });
  });

  app.use("/api", (_req, res) => res.status(404).json({ error: "Not found." }));

  // Serve the built frontend if it's there (production, single deploy).
  const dist = join(here, "../../client/dist");
  if (existsSync(dist)) {
    app.use(express.static(dist, { maxAge: "1h", index: false }));
    app.get(/.*/, (_req, res) => res.sendFile(join(dist, "index.html")));
  }

  // Last-resort error handler: malformed JSON and anything unexpected.
  app.use((err, _req, res, _next) => {
    if (err?.type === "entity.parse.failed") return res.status(400).json({ error: "Send the form as JSON." });
    console.error(err);
    res.status(500).json({ error: "Something went wrong on the server. Try again, or email me directly." });
  });

  return app;
}
