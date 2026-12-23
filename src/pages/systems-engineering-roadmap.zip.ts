import { execFileSync } from "node:child_process";
import { downloads } from "../lib/download";
export function GET() {
  const files = downloads();
  const archive = execFileSync(
    "python3",
    [
      "-c",
      `
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import json, sys
with ZipFile(sys.stdout.buffer, "w") as archive:
    for path, text in sorted(json.load(sys.stdin).items()):
        archive.writestr(ZipInfo("curriculum/" + path), text+"\\n", compress_type=ZIP_DEFLATED)
`,
    ],
    {
      input: JSON.stringify(Object.fromEntries(files)),
      maxBuffer: 16 * 1024 * 1024,
    },
  );
  return new Response(new Uint8Array(archive), {
    headers: { "Content-Type": "application/zip" },
  });
}
