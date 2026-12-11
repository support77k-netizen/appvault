import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/security/session";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ authenticated: false }, { status: 200 });
    return NextResponse.json(
      { authenticated: true, csrfToken: session.csrfToken, email: session.email },
      { headers: { "Cache-Control": "no-store, private" } },
    );
  } catch {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }
}
