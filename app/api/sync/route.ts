import { NextRequest, NextResponse } from "next/server";
import { randomInt } from "crypto";
import { prisma } from "@/lib/prisma";
import { getDeviceIdFromCookies, getDeviceIdFromRequest } from "@/lib/device";

// Unambiguous characters only (no 0/O, 1/I/L) so the code is easy to type on a phone.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 8;
const CODE_TTL_MS = 10 * 60 * 1000;

function generateCode(): string {
  return Array.from({ length: CODE_LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
}

// Creates a short-lived, single-use code that lets another device open this device's chats.
export async function POST(req: NextRequest) {
  try {
    const deviceId = getDeviceIdFromRequest(req) || (await getDeviceIdFromCookies());
    if (!deviceId) {
      return NextResponse.json({ error: "Device ID missing" }, { status: 400 });
    }

    await prisma.syncCode.deleteMany({ where: { expiresAt: { lt: new Date() } } });

    const code = generateCode();
    const expiresAt = new Date(Date.now() + CODE_TTL_MS);
    await prisma.syncCode.create({ data: { code, deviceId, expiresAt } });

    return NextResponse.json({ code, expiresAt });
  } catch (error) {
    console.error("POST /api/sync error:", error);
    return NextResponse.json({ error: "Failed to create sync code" }, { status: 500 });
  }
}
