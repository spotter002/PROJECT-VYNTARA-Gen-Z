/**
 * Starts a local PostgreSQL server with prebuilt binaries, for development.
 * Production uses Neon/Supabase via DATABASE_URL instead — this script is
 * never run on Vercel.
 */
import EmbeddedPostgres from "embedded-postgres";
import fs from "node:fs";
import path from "node:path";

const port = Number(process.env.PG_DEV_PORT ?? 5432);
const dataDir = path.resolve(process.env.PG_DEV_DATA_DIR ?? ".pgdata");
const database = "vyntara";

async function main() {
  const fresh = !fs.existsSync(dataDir);
  const pg = new EmbeddedPostgres({
    databaseDir: dataDir,
    user: "vyntara",
    password: "vyntara",
    port,
    persistent: true,
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
  });

  if (fresh) {
    console.log(`[db] initialising cluster in ${dataDir}`);
    await pg.initialise();
  }

  await pg.start();
  console.log(`[db] PostgreSQL running on port ${port}`);

  try {
    await pg.createDatabase(database);
    console.log(`[db] created database "${database}"`);
  } catch {
    console.log(`[db] database "${database}" already exists`);
  }

  console.log(
    `[db] DATABASE_URL="postgresql://vyntara:vyntara@localhost:${port}/${database}?schema=public"`
  );
  console.log("[db] press Ctrl+C to stop");

  const shutdown = async () => {
    console.log("\n[db] stopping…");
    await pg.stop().catch(() => undefined);
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  // Keep the process alive while postgres runs.
  await new Promise(() => {});
}

main().catch((error) => {
  console.error("[db] failed:", error);
  process.exit(1);
});
