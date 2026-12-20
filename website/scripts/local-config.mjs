import { existsSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
if (!existsSync(".dev.vars")) {
  writeFileSync(
    ".dev.vars",
    "APP_ORIGIN=http://localhost:8787\nBETTER_AUTH_SECRET=" +
      randomBytes(48).toString("hex") +
      "\n",
    { flag: "wx", mode: 0o600 },
  );
}
