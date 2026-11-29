import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const response = await fetch(`${PUBLIC_API_URL}/reports/agent-performance?${request.nextUrl.searchParams.toString()}`, {
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      cache: "no-store",
    });
    return NextResponse.json(await response.json(), { status: response.status });
  } catch (error) {
    console.error("Agent-performance report proxy failed:", error);
    return NextResponse.json({ success: false, error: "Failed to load agent-performance report" }, { status: 500 });
  }
}
