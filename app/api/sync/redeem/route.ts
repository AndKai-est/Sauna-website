import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEVICE_COOKIE_NAME, getDeviceIdFromCookies, getDeviceIdFromRequest } from "@/lib/device";

// Redeems a sync code: this browser adopts the code owner's device ID, so both devices
// see the same chats. Any chats already created here are moved over to the shared ID.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const code = typeof body.code === "string" ? body.code.replace(/[\s-]/g, "").toUpperCase() : "";
    if (!code) {
      return NextResponse.json({ error: "Enter a sync code." }, { status: 400 });
    }

    const entry = await prisma.syncCode.findUnique({ where: { code } });
    if (!entry || entry.expiresAt < new Date()) {
      return NextResponse.json({ error: "That code is invalid or has expired." }, { status: 404 });
    }

    // Single use
    await prisma.syncCode.delete({ where: { code } });

    const currentDeviceId = getDeviceIdFromRequest(req) || (await getDeviceIdFromCookies());
    if (currentDeviceId && currentDeviceId !== entry.deviceId) {
      await prisma.chatSession.updateMany({
        where: { deviceId: currentDeviceId },
        data: { deviceId: entry.deviceId },
      });
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set({
      name: DEVICE_COOKIE_NAME,
      value: entry.deviceId,
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return response;
  } catch (error) {
    console.error("POST /api/sync/redeem error:", error);
    return NextResponse.json({ error: "Failed to redeem sync code" }, { status: 500 });
  }
}
