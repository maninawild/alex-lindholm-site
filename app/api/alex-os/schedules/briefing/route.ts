import { NextResponse } from "next/server";
import { sendDailyBriefing } from "@/lib/alex-os/briefing";
import { verifyCron } from "@/lib/alex-os/security";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(request: Request) {
  if (!verifyCron(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    return NextResponse.json(await sendDailyBriefing(), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Alex OS briefing failed", error);
    return NextResponse.json({ error: "Briefing failed" }, { status: 500 });
  }
}
