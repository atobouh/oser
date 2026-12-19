import { references } from "../../lib/roadmap";
import type { APIRoute } from "astro";
export const getStaticPaths = () =>
  Array.from(references.keys(), (id) => ({ params: { id } }));
export const GET: APIRoute = ({ params }) =>
  Response.json({ html: references.get(params.id!) });
