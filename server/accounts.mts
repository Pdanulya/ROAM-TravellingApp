/// <reference types="node" />
import { createServer } from "node:http";
import {
  randomBytes,
  randomInt,
  scrypt,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import { mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { validate } from "../src/auth/validation.ts";

const preview = process.argv.includes("--preview");
const port = Number(process.env.ACCOUNT_PORT || 8787);
mkdirSync(".roam-data", { recursive: true });
const db = new DatabaseSync(
  process.env.ROAM_TEST_DB === "memory"
    ? ":memory:"
    : ".roam-data/" + (preview ? "preview" : "verified") + ".sqlite",
);
db.exec(`
CREATE TABLE IF NOT EXISTS users (
 id INTEGER PRIMARY KEY, name TEXT NOT NULL, username TEXT UNIQUE NOT NULL,
 email TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
 digest TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), expires INTEGER NOT NULL
);`);
type UserRow = { id: number; name: string; hash: string; salt: string };
const limits = new Map<string, { until: number; count: number }>();
const token = () => randomBytes(32).toString("hex");
const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
function hashPassword(password: string, salt: string) {
  return new Promise<string>((resolve, reject) =>
    scrypt(
      password,
      salt,
      64,
      { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (err, key) => (err ? reject(err) : resolve(key.toString("hex"))),
    ),
  );
}
function limited(key: string, max: number) {
  let bucket = limits.get(key);
  if (!bucket || bucket.until <= Date.now()) {
    bucket = { until: Date.now() + 60000, count: 0 };
    limits.set(key, bucket);
  }
  return ++bucket.count > max;
}
function session(user: { id: number; name: string }) {
  const accessToken = token(),
    expires = Date.now() + 86400000;
  db.prepare("INSERT INTO sessions VALUES(?,?,?)").run(
    digest(accessToken),
    user.id,
    expires,
  );
  return { accessToken, expires, id: user.id, firstName: user.name };
}
const server = createServer(async (req, res) => {
  const origin = req.headers.origin;
  if (origin) {
    if (
      !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin) &&
      origin !== process.env.ROAM_WEB_ORIGIN
    ) {
      res.writeHead(403).end();
      return;
    }
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization",
    );
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  }
  if (req.method === "OPTIONS") {
    res.writeHead(204).end();
    return;
  }
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  function reply(data: unknown, status = 200) {
    res.writeHead(status);
    res.end(JSON.stringify(data));
  }
  function fail(error: string, status = 400) {
    reply({ error }, status);
  }
  try {
    if (
      req.method !== "POST" ||
      !req.headers["content-type"]?.startsWith("application/json")
    )
      return fail("JSON POST required.", 405);
    const ip = req.socket.remoteAddress || "local";
    if (limited("ip:" + ip, 60))
      return fail("Too many requests. Wait a minute.", 429);
    let body = "";
    req.setEncoding("utf8");
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 4096) return fail("Request too large.", 413);
    }
    const data = JSON.parse(body);
    if (!data || typeof data !== "object") return fail("Invalid request.");
    const field = (key: string): string =>
      typeof data[key] === "string" ? data[key] : "";
    const username = field("username").trim().toLowerCase();
    const email = field("email").trim().toLowerCase();
    const password = field("password"),
      name = field("firstName").trim();
    const now = Date.now();
    for (const [key, item] of limits) if (item.until <= now) limits.delete(key);
    db.prepare("DELETE FROM sessions WHERE expires<=?").run(now);
    if (req.url === "/register") {
      const errors = validate(
        {
          username,
          email,
          password,
          firstName: name,
          confirmPassword: field("confirmPassword"),
        },
        true,
      );
      const issue = Object.values(errors)[0];
      if (issue) return fail(issue);
      if (db.prepare("SELECT 1 FROM users WHERE email=?").get(email))
        return fail(
          "An account already uses this email. Sign in instead.",
          409,
        );
      if (db.prepare("SELECT 1 FROM users WHERE username=?").get(username))
        return fail("That username is taken.", 409);
      if (limited("email:" + email, 3) || limited("signup:" + ip, 10))
        return fail("Too many registrations. Try again in a minute.", 429);
      const salt = token();
      const hash = await hashPassword(password, salt);
      // Negative IDs avoid collisions with DummyJSON's positive IDs.
      const id = -randomInt(1, 2 ** 47);
      const result = db
        .prepare(
          "INSERT INTO users VALUES (?,?,?,?,?,?) ON CONFLICT DO NOTHING",
        )
        .run(id, name, username, email, salt, hash);
      if (!result.changes)
        return fail("Email or username already registered.", 409);
      return reply({ created: true }, 201);
    }
    if (req.url === "/login") {
      if (!username || !password || password.length > 128)
        return fail("Enter your email or username and password.");
      if (limited("login:" + username, 10) || limited("password:" + ip, 20))
        return fail("Too many attempts. Try again in a minute.", 429);
      const user = db
        .prepare("SELECT * FROM users WHERE email=? OR username=?")
        .get(username, username) as UserRow | undefined;
      const hash = await hashPassword(password, user?.salt ?? token());
      if (!user || !timingSafeEqual(Buffer.from(hash), Buffer.from(user.hash)))
        return fail("Incorrect email, username or password.", 401);
      return reply(session(user));
    }
    const auth = digest(
      req.headers.authorization?.replace(/^Bearer /, "") || "",
    );
    if (req.url === "/logout") {
      db.prepare("DELETE FROM sessions WHERE digest=?").run(auth);
      return reply({ ok: true });
    }
    if (req.url === "/session") {
      const user = db
        .prepare(
          "SELECT users.id, users.name AS firstName FROM sessions JOIN users ON users.id=sessions.user_id WHERE digest=?",
        )
        .get(auth);
      return user ? reply(user) : fail("Session expired.", 401);
    }
    fail("Unknown endpoint.", 404);
  } catch (error) {
    if (error instanceof SyntaxError) return fail("Invalid request.");
    fail("Account service unavailable. Please retry.", 503);
  }
});
server.listen(port, process.env.ACCOUNT_HOST || "127.0.0.1", () =>
  console.log(
    "Roam accounts listening on port",
    port,
    preview ? "(preview)" : "(personal accounts)",
  ),
);
