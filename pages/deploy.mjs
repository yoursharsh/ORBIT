import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";

// Keep the Pages config separate from Vite's generated Workers deploy redirect.
const staging = mkdtempSync(join(tmpdir(), "orbit-pages-"));
try {
  cpSync("dist/client", join(staging, "site"), { recursive: true });
  cpSync("pages/functions", join(staging, "functions"), { recursive: true });
  cpSync("pages/wrangler.jsonc", join(staging, "wrangler.jsonc"));
  execFileSync(
    process.execPath,
    [
      resolve("node_modules/wrangler/bin/wrangler.js"),
      "pages",
      "deploy",
      "--branch",
      "main",
    ],
    { cwd: staging, stdio: "inherit" },
  );
} finally {
  rmSync(staging, { recursive: true, force: true });
}
