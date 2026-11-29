import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

const ALLOWED_REPORTS = new Set(["conversations", "response-times", "agent-performance"]);

export async function GET(request: NextRequest, context: { params: Promise<{ report: string }> }) {
  try {
    const { report } = await context.params;
    if (!ALLOWED_REPORTS.has(report)) return NextResponse.json({ success: false, error: "Report not found" }, { status: 404 });
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const response = await fetch(`${PUBLIC_API_URL}/reports/${report}/export?${request.nextUrl.searchParams.toString()}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}, cache: "no-store",
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({ success: false, error: "Failed to export report" }));
      return NextResponse.json(body, { status: response.status });
    }
    return new NextResponse(await response.arrayBuffer(), {
      status: 200,
      headers: {
        "Content-Type": response.headers.get("content-type") || "application/octet-stream",
        "Content-Disposition": response.headers.get("content-disposition") || `attachment; filename="wazely-report"`,
      },
    });
  } catch (error) {
    console.error("Report export proxy failed:", error);
    return NextResponse.json({ success: false, error: "Failed to export report" }, { status: 500 });
  }
}
