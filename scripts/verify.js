const { readdirSync } = require("node:fs");
const { join } = require("node:path");
const { execFileSync } = require("node:child_process");

for (const folder of ["src", "scripts", "test"]) {
  for (const file of readdirSync(folder, { recursive: true })) {
    if (file.endsWith(".js")) {
      execFileSync(process.execPath, ["--check", join(folder, file)], { stdio: "inherit" });
    }
  }
}
console.log("Sintaxis JavaScript verificada.");
