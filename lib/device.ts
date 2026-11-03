import { cookies } from "next/headers";
import { NextRequest } from "next/server";

export const DEVICE_COOKIE_NAME = "sauna_device_id";

export async function getDeviceIdFromCookies(): Promise<string> {
  const cookieStore = await cookies();
  return cookieStore.get(DEVICE_COOKIE_NAME)?.value || "";
}

export function getDeviceIdFromRequest(req: NextRequest): string {
  return req.cookies.get(DEVICE_COOKIE_NAME)?.value || "";
}

