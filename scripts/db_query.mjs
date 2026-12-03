#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, "..");
const ENV_LOCAL_PATH = path.join(WEB_ROOT, ".env.local");

function loadEnvFile(filePath) {
  const env = {};
  if (!fs.existsSync(filePath)) return env;
  const content = fs.readFileSync(filePath, "utf-8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
    env[key] = val;
  }
  return env;
}

const fileEnv = loadEnvFile(ENV_LOCAL_PATH);
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || fileEnv.VITE_SUPABASE_URL || "";
const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  fileEnv.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  fileEnv.VITE_SUPABASE_PUBLISHABLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  fileEnv.VITE_SUPABASE_ANON_KEY ||
  "";
const SUPABASE_DB_URL = process.env.SUPABASE_DB_URL || fileEnv.SUPABASE_DB_URL || "";

function extractProjectRef(url) {
  try {
    const host = new URL(url).hostname;
    return host.split(".")[0] || "project-ref";
  } catch {
    return "project-ref";
  }
}

function isDbUrlConfigured(dbUrl) {
  if (!dbUrl) return false;
  if (
    dbUrl.includes("[YOUR-PASSWORD]") ||
    dbUrl.includes("your-password") ||
    dbUrl.includes("placeholder")
  ) {
    return false;
  }
  return dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");
}

function findPsqlBinary() {
  const candidates = ["/opt/homebrew/bin/psql", "/usr/local/bin/psql", "psql"];
  for (const bin of candidates) {
    const res = spawnSync(bin, ["--version"], { encoding: "utf-8" });
    if (res.status === 0) return bin;
  }
  return null;
}

function printManualQueryFallback(sqlText, sourceLabel = "Inline SQL") {
  const projectRef = extractProjectRef(SUPABASE_URL);
  const sqlEditorUrl = `https://supabase.com/dashboard/project/${projectRef}/sql/new`;

  console.log("================================================================================");
  console.log("⚠️  EKSEKUSI SQL LANGSUNG BELUM AKTIF (SUPABASE_DB_URL BELUM DIISI DI .env.local)");
  console.log("================================================================================");
  console.log("Agar agen dapat mengeksekusi SQL/DDL otomatis via psql tanpa copy-paste manual:");
  console.log("1. Buka Supabase Dashboard -> Connect -> Transaction/Session Pooler URI");
  console.log("2. Tambahkan baris berikut ke web/.env.local:");
  console.log(`   SUPABASE_DB_URL="postgresql://postgres.${projectRef}:[PASSWORD_DB_ANDA]@aws-0-ap-northeast-1.pooler.supabase.com:6543/postgres"`);
  console.log("");
  console.log(`📌 OPSI MANUAL QUERY (SIAP COPY) — Sumber: ${sourceLabel}`);
  console.log(`🔗 Buka SQL Editor: ${sqlEditorUrl}`);
  console.log("--------------------------------------------------------------------------------");
  console.log(sqlText.trim());
  console.log("--------------------------------------------------------------------------------");
}

async function runRestTableQuery(tableName, selectCols = "*", limit = "20") {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error("Error: VITE_SUPABASE_URL atau VITE_SUPABASE_PUBLISHABLE_KEY belum diatur di web/.env.local");
    process.exit(1);
  }
  const endpoint = `${SUPABASE_URL.replace(/\/$/, "")}/rest/v1/${encodeURIComponent(
    tableName
  )}?select=${encodeURIComponent(selectCols)}&limit=${encodeURIComponent(limit)}`;

  const res = await fetch(endpoint, {
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      Accept: "application/json",
    },
  });

  const bodyText = await res.text();
  if (!res.ok) {
    console.error(`REST API Error (${res.status} ${res.statusText}):`);
    console.error(bodyText);
    process.exit(1);
  }

  try {
    const parsed = JSON.parse(bodyText);
    console.log(JSON.stringify(parsed, null, 2));
  } catch {
    console.log(bodyText);
  }
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
    console.log(`Usage:
  npm run db:query -- "<SQL_QUERY>"                  # Jalankan SQL via psql (atau tampilkan Manual Query jika SUPABASE_DB_URL belum diisi)
  npm run db:query -- --file <path/to/file.sql>      # Jalankan file migrasi .sql
  npm run db:query -- --table <nama_tabel>           # Cek isi tabel via Supabase REST API
  npm run db:query -- --status                       # Cek status koneksi Supabase & kesiapan psql`);
    return;
  }

  if (args.includes("--status")) {
    const psqlBin = findPsqlBinary();
    const projectRef = extractProjectRef(SUPABASE_URL);
    console.log("=== STATUS KONEKSI SUPABASE PORTAL ===");
    console.log(`- Project Ref         : ${projectRef}`);
    console.log(`- VITE_SUPABASE_URL   : ${SUPABASE_URL || "(belum diisi)"}`);
    console.log(`- REST Key Tersedia   : ${SUPABASE_KEY ? "Ya" : "Tidak"}`);
    console.log(`- psql Terinstal      : ${psqlBin || "Tidak ditemukan"}`);
    console.log(
      `- SUPABASE_DB_URL     : ${
        isDbUrlConfigured(SUPABASE_DB_URL)
          ? "Terkonfigurasi (Mode SQL Otomatis Aktif)"
          : "Belum dikonfigurasi (Mode Fallback Manual Query Aktif)"
      }`
    );
    return;
  }

  const tableIdx = args.indexOf("--table");
  if (tableIdx !== -1 && args[tableIdx + 1]) {
    const tableName = args[tableIdx + 1];
    const selectIdx = args.indexOf("--select");
    const limitIdx = args.indexOf("--limit");
    const selectCols = selectIdx !== -1 && args[selectIdx + 1] ? args[selectIdx + 1] : "*";
    const limit = limitIdx !== -1 && args[limitIdx + 1] ? args[limitIdx + 1] : "20";
    await runRestTableQuery(tableName, selectCols, limit);
    return;
  }

  const fileIdx = args.indexOf("--file");
  if (fileIdx !== -1 && args[fileIdx + 1]) {
    const targetFile = path.resolve(process.cwd(), args[fileIdx + 1]);
    if (!fs.existsSync(targetFile)) {
      console.error(`File SQL tidak ditemukan: ${targetFile}`);
      process.exit(1);
    }
    const sqlContent = fs.readFileSync(targetFile, "utf-8");
    const psqlBin = findPsqlBinary();
    if (isDbUrlConfigured(SUPABASE_DB_URL) && psqlBin) {
      const res = spawnSync(psqlBin, [SUPABASE_DB_URL, "-v", "ON_ERROR_STOP=1", "-f", targetFile], {
        stdio: "inherit",
      });
      process.exit(res.status ?? 0);
    } else {
      printManualQueryFallback(sqlContent, path.basename(targetFile));
      return;
    }
  }

  // Default: treat argument as SQL query
  const sqlIdx = args.indexOf("--sql");
  const sqlQuery = sqlIdx !== -1 && args[sqlIdx + 1] ? args[sqlIdx + 1] : args.join(" ");
  const psqlBin = findPsqlBinary();

  if (isDbUrlConfigured(SUPABASE_DB_URL) && psqlBin) {
    const res = spawnSync(psqlBin, [SUPABASE_DB_URL, "-v", "ON_ERROR_STOP=1", "-c", sqlQuery], {
      stdio: "inherit",
    });
    process.exit(res.status ?? 0);
  } else {
    printManualQueryFallback(sqlQuery, "Terminal Command");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
