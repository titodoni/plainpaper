import { NextResponse } from "next/server";
import { readStats, riskPercentile } from "@/lib/stats";

/** Public, anonymous counters. `?high=N` also returns how this document ranks on risky terms. */
export async function GET(req: Request) {
  // Read the request first: it marks this route as dynamic before any file is touched.
  const high = Number(new URL(req.url).searchParams.get("high"));
  const s = await readStats();
  const percentile = Number.isFinite(high) && high >= 0 ? riskPercentile(s.riskBuckets, high) : null;
  return NextResponse.json(
    { ...s, percentile },
    { headers: { "Cache-Control": "public, max-age=15, s-maxage=15" } },
  );
}
