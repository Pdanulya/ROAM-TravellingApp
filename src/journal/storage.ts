import { openDatabaseSync } from "expo-sqlite";
function database() {
  const db = openDatabaseSync("roam.db");
  db.execSync(
    "CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)",
  );
  return db;
}
let connection: ReturnType<typeof database> | undefined;
function db() {
  return (connection ??= database());
}
export function write(key: string, value: string) {
  db().runSync(
    "INSERT OR REPLACE INTO settings(key,value) VALUES (?,?)",
    key,
    value,
  );
}
export function nightMode() {
  return (
    db().getFirstSync<{ value: string }>(
      "SELECT value FROM settings WHERE key=?",
      "night",
    )?.value === "true"
  );
}

export function remove(key: string) {
  db().runSync("DELETE FROM settings WHERE key=?", key);
}
export function records(prefix: string) {
  return db().getAllSync<{ value: string }>(
    "SELECT value FROM settings WHERE key LIKE ?",
    prefix + "%",
  );
}
