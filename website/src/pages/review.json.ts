import { checks } from "../lib/checks";
export const GET = () => Response.json([...checks.values()].flat());
