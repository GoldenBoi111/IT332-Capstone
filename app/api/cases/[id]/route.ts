import { getCase } from "../../../lib/cases";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const record = getCase((await params).id);
  if (!record) return Response.json({ error: "Case not found." }, { status: 404 });
  return Response.json({ record }, { headers: { "Cache-Control": "no-store" } });
}
