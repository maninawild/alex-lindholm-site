import { NextResponse } from "next/server";
import { verifyCron } from "@/lib/alex-os/security";
import { runWorker } from "@/lib/alex-os/worker";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(request: Request) {
  if (!verifyCron(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    return NextResponse.json(await runWorker(), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Alex OS worker failed", error);
    return NextResponse.json({ error: "Worker failed" }, { status: 500 });
  }
}
