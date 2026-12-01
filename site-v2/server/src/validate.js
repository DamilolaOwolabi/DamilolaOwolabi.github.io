/**
 * Validates and trims a contact submission.
 * Returns { ok: true, value } or { ok: false, fields } where fields maps a
 * field name to a message the form can show under that input.
 */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContact(body) {
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  const fields = {};

  if (!name) fields.name = "Enter your name.";
  else if (name.length > 100) fields.name = "Keep your name under 100 characters.";

  if (!email) fields.email = "Enter your email so I can reply.";
  else if (email.length > 200 || !EMAIL.test(email)) fields.email = "Enter an email like name@example.com.";

  if (!message) fields.message = "Write a message.";
  else if (message.length < 10) fields.message = "Add a little more detail (at least 10 characters).";
  else if (message.length > 5000) fields.message = "Keep the message under 5,000 characters.";

  return Object.keys(fields).length ? { ok: false, fields } : { ok: true, value: { name, email, message } };
}
