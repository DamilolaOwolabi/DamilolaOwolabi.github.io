/** Server entry point: opens the database and starts listening. */
import { createApp } from "./app.js";
import { openDb } from "./db.js";

const port = Number(process.env.PORT) || 8787;
const db = openDb();
const app = createApp({ db });

const server = app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
  if (!process.env.ADMIN_TOKEN) console.warn("ADMIN_TOKEN is not set, so GET /api/messages is disabled.");
});

// Close cleanly so SQLite flushes its write-ahead log.
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close(() => { db.close(); process.exit(0); }));
}
