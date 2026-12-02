import { catalogQuery, listCases } from "../../lib/cases";
import { caseFilters } from "../../case-details";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const parsed = catalogQuery.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return Response.json({ error: "Use a known topic and a search of 120 characters or fewer." }, { status: 400 });
  const records = listCases(parsed.data);
  return Response.json({ records, total: records.length, filters: caseFilters, reviewedAt: "2026-11-29" }, { headers: { "Cache-Control": "no-store" } });
}
