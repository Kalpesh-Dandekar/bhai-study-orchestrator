import { createDatabase } from "../db/connection";
import { initializeSchema } from "../db/initialize";
import { seedDatabase } from "../db/seed";

async function main() {
  const connection = createDatabase();
  initializeSchema(connection.sqlite);
  await seedDatabase(connection.db);
  connection.sqlite.close();
  console.log("Synthetic personas seeded idempotently; existing tasks were preserved.");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
