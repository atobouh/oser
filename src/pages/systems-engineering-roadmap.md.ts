import { downloads, singleFile } from "../lib/download";
export function GET() {
  return new Response(singleFile(downloads()), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
