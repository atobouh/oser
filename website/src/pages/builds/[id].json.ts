import { lessons, overviews } from "../../lib/roadmap";
import type { APIRoute } from "astro";
export const getStaticPaths = () =>
  Array.from(lessons.keys(), (id) => ({ params: { id } }));
export const GET: APIRoute = ({ params }) =>
  Response.json({
    html: lessons.get(params.id!),
    overview: overviews.get(params.id!),
  });
