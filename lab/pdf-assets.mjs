import { cpSync } from "node:fs";

// The PDF worker fetches only the local resources needed for an opened book.
for (const path of ["cmaps", "standard_fonts", "wasm", "LICENSE"]) {
  cpSync("node_modules/pdfjs-dist/" + path, "dist/pdfjs/" + path, {
    recursive: true,
  });
}
