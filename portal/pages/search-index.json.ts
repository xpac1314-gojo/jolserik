import { makeIndex } from "../lib/index";
export async function GET() {
  return Response.json(await makeIndex());
}
