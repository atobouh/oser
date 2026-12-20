import { existsSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
if (!existsSync("worker/.dev.vars")) {
  writeFileSync(
    "worker/.dev.vars",
    "BETTER_AUTH_SECRET=" + randomBytes(48).toString("hex") + "\n",
    { flag: "wx", mode: 0o600 },
  );
}
