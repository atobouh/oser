import { execFileSync } from "node:child_process";

export function GET() {
  const archive = execFileSync(
    "python3",
    [
      "-c",
      `
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import sys
with ZipFile(sys.stdout.buffer, "w", compression=ZIP_DEFLATED) as archive:
    for path in sorted(Path("curriculum").rglob("*.md")):
        archive.write(path)
`,
    ],
    { maxBuffer: 16 * 1024 * 1024 },
  );
  return new Response(new Uint8Array(archive), {
    headers: { "Content-Type": "application/zip" },
  });
}
