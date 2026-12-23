import { libraryIndex } from "../lib/library";
export function GET() {
  return Response.json(libraryIndex);
}
