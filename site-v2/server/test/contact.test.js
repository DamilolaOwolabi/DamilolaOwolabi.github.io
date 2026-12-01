// Run with: npm test   (uses Node's built-in test runner)
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createApp } from "../src/app.js";
import { openDb } from "../src/db.js";

let server;
let base;
const db = openDb(":memory:");

before(async () => {
  server = createApp({ db, adminToken: "test-token" }).listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://localhost:${server.address().port}`;
});
after(() => { server.close(); db.close(); });

const post = (body) =>
  fetch(`${base}/api/contact`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

test("saves a valid message", async () => {
  const res = await post({ name: "Ada", email: "ada@example.com", message: "Hello, I'd like to talk about a role." });
  assert.equal(res.status, 201);
  const list = await fetch(`${base}/api/messages`, { headers: { Authorization: "Bearer test-token" } }).then((r) => r.json());
  assert.equal(list.messages.length, 1);
  assert.equal(list.messages[0].email, "ada@example.com");
});

test("rejects invalid fields with per-field errors", async () => {
  const res = await post({ name: "", email: "nope", message: "hi" });
  assert.equal(res.status, 422);
  const body = await res.json();
  assert.ok(body.fields.name && body.fields.email && body.fields.message);
});

test("honeypot submissions are accepted but not stored", async () => {
  const before = db.list().length;
  const res = await post({ name: "Bot", email: "bot@example.com", message: "Buy things now please", company: "Spam Inc" });
  assert.equal(res.status, 201);
  assert.equal(db.list().length, before);
});

test("admin routes need the token", async () => {
  const res = await fetch(`${base}/api/messages`);
  assert.equal(res.status, 401);
});
