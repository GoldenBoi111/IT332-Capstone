import { NextResponse } from "next/server";
import { aiReportBars, cases, detectionBars, risks, sources } from "@/app/data";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    {
      updatedAt: "2026-11-29",
      geography: "U.S.-focused cases and organizations; IC3 also receives international complaints",
      cases,
      risks,
      sources,
      aiReportBars,
      detectionBars,
      statistics: {
        ic3AiComplaints: 22364,
        ic3AiAdjustedLossUsd: 893346472,
        ic3AiDefinition: "Complaints with an AI-related reference; not confirmed deepfake-only incidents.",
        humanDeepfakeHitRate: 55.54,
        humanDetectionConfidenceInterval: "48.87 to 62.10",
        metaAnalysisStudies: 56,
        metaAnalysisParticipants: 86155,
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
