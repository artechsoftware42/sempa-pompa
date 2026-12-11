import { existsSync } from "node:fs";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const envFile = path.join(root, ".env.local");
if (existsSync(envFile)) process.loadEnvFile(envFile);
const action = process.argv[2] ?? "check";
const account = process.env.CLOUDFLARE_ACCOUNT_ID;
const database = process.env.CLOUDFLARE_D1_DATABASE_ID;
const expectedName = process.env.CLOUDFLARE_D1_DATABASE_NAME ?? "sempa-pompa";
const token = process.env.CLOUDFLARE_API_TOKEN;
const locales = ["tr", "en", "es", "ru"];
const sections = ["hero", "about", "global_presence", "sempa_at_a_glance", "strategic_direction", "corporate_culture"];

async function request(suffix = "", body) {
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/d1/database/${database}${suffix}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(60000),
  });
  let result;
  try { result = await response.json(); }
  catch { throw new Error(`Cloudflare returned HTTP ${response.status}; no JSON response.`); }
  if (!response.ok || !result.success) {
    // Never print request headers, token or full response content.
    const codes = (result.errors ?? []).map(error => error.code).join(", ");
    throw new Error(`Cloudflare HTTP ${response.status}${codes ? ` (code ${codes})` : ""}. Check D1 token permissions, account and database IDs.`);
  }
  return result.result;
}

async function query(sql, params = []) {
  const results = await request("/query", { sql, params });
  if (results.some(result => !result.success)) throw new Error("D1 query failed.");
  return results;
}

async function getRows() {
  const result = await query("SELECT id, section, locale, content FROM about_us ORDER BY id");
  const rows = result[0].results;
  if (rows.length !== 24 || new Set(rows.map(row => `${row.section}:${row.locale}`)).size !== 24 || rows.some(row => !sections.includes(row.section) || !locales.includes(row.locale))) {
    throw new Error("about_us no longer matches the inspected six-section, four-language structure. Review it before importing.");
  }
  for (const row of rows) JSON.parse(row.content);
  return rows;
}

async function backup(rows) {
  const directory = path.join(root, ".tmp/d1-backups");
  await mkdir(directory, { recursive: true });
  const filename = path.join(directory, `about-us-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  await writeFile(filename, JSON.stringify({ database: expectedName, databaseId: database, rows }, null, 2) + "\n", { flag: "wx" });
  console.log(`Backup saved: ${filename}`);
}

async function main() {
  if (!["check", "backup-about-us", "seed-about-us"].includes(action)) throw new Error("Unknown command.");
  if (!token?.trim()) throw new Error("Add CLOUDFLARE_API_TOKEN to .env.local, then run npm run d1:check. Do not paste the token in chat.");
  if (!/^[a-f0-9]{32}$/i.test(account ?? "") || !/^[a-f0-9-]{36}$/i.test(database ?? "")) throw new Error("Invalid Cloudflare account/database ID.");
  const metadata = await request();
  if (metadata.name !== expectedName || expectedName !== "sempa-pompa") throw new Error("Database name does not match sempa-pompa; stopped.");
  console.log(`Connected: ${metadata.name}`);
  const rows = await getRows();
  if (action === "check") {
    console.table(rows.map(({ section, locale, content }) => ({ section, locale, populated: Object.keys(JSON.parse(content)).length > 0 })));
    return;
  }
  await backup(rows);
  if (action === "backup-about-us") return;
  const seedPath = path.join(root, "data/d1/about-us/seed.json");
  if (!existsSync(seedPath)) throw new Error("The reviewed About Us seed has not been prepared yet. No changes made.");
  const seed = JSON.parse(await readFile(seedPath, "utf8"));
  if (seed.length !== 20 || new Set(seed.map(row => `${row.section}:${row.locale}`)).size !== 20 || seed.some(row => !sections.slice(1).includes(row.section) || !locales.includes(row.locale) || !row.content || Array.isArray(row.content) || typeof row.content !== "object" || !Object.keys(row.content).length)) {
    throw new Error("Invalid seed; expected five non-hero sections in four languages.");
  }
  const pending = seed.filter(record => {
    const existing = rows.find(row => row.section === record.section && row.locale === record.locale);
    const content = JSON.parse(existing.content);
    if (JSON.stringify(content) === JSON.stringify(record.content)) return false;
    if (Object.keys(content).length) throw new Error(`Existing nonempty data differs for ${record.section}:${record.locale}; stopped without overwriting.`);
    return true;
  });
  if (!pending.length) { console.log("About Us is already up to date; no changes made."); return; }
  const batch = pending.map(record => ({
    sql: "UPDATE about_us SET content=? WHERE section=? AND locale=? AND content='{}'",
    params: [JSON.stringify(record.content), record.section, record.locale],
  }));
  const result = await request("/query", { batch });
  if (result.some(item => !item.success)) throw new Error("D1 reported an import error; use the saved backup for review.");
  const after = await getRows();
  for (const record of seed) {
    const stored = JSON.parse(after.find(row => row.section === record.section && row.locale === record.locale).content);
    if (JSON.stringify(stored) !== JSON.stringify(record.content)) throw new Error(`Verification failed: ${record.section}:${record.locale}`);
  }
  for (const row of rows.filter(row => row.section === "hero")) {
    if (after.find(item => item.id === row.id).content !== row.content) throw new Error("Hero changed unexpectedly; review the saved backup.");
  }
  console.log(`Verified: ${pending.length} About Us records updated; all four hero records preserved.`);
}

main().catch(error => {
  const message = String(error.message).replaceAll(token || "__NO_TOKEN__", "[REDACTED]");
  console.error(message);
  process.exitCode = 1;
});
