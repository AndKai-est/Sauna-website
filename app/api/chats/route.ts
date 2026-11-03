import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDeviceIdFromCookies, getDeviceIdFromRequest } from "@/lib/device";

// Chats are shared: every device sees every chat, so history follows the user across devices.
export async function GET() {
  try {
    const chats = await prisma.chatSession.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        systemPrompt: true,
        messages: {
          take: 1,
          orderBy: { createdAt: "desc" },
        },
      },
    });

    return NextResponse.json({ chats });
  } catch (error) {
    console.error("GET /api/chats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch chats" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    let deviceId = getDeviceIdFromRequest(req);
    if (!deviceId) {
      deviceId = await getDeviceIdFromCookies();
    }

    // deviceId only records which browser created the chat; it no longer restricts access.
    deviceId = deviceId || "unknown";

    const body = await req.json().catch(() => ({}));
    const { systemPromptId, model, temperature, topP } = body;

    const chat = await prisma.chatSession.create({
      data: {
        deviceId,
        title: "New chat",
        model: model || "ChatGPT",
        temperature: typeof temperature === "number" ? temperature : 0.7,
        topP: typeof topP === "number" ? topP : 1.0,
        systemPromptId: systemPromptId || null,
      },
      include: {
        systemPrompt: true,
        messages: true,
      },
    });

    return NextResponse.json({ chat }, { status: 201 });
  } catch (error) {
    console.error("POST /api/chats error:", error);
    return NextResponse.json(
      { error: "Failed to create chat" },
      { status: 500 }
    );
  }
}
