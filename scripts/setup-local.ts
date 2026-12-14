import { execSync } from "node:child_process";

function run(command: string) {
  console.log(`\n$ ${command}`);
  execSync(command, { stdio: "inherit" });
}

run("prisma generate");
run("prisma db push");
run("tsx prisma/seed.ts");
console.log("\nLocal Vyntara database is ready. Run `npm run dev`.");
