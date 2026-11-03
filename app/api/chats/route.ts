import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDeviceIdFromCookies, getDeviceIdFromRequest } from "@/lib/device";

export async function GET(req: NextRequest) {
  try {
    let deviceId = getDeviceIdFromRequest(req);
    if (!deviceId) {
      deviceId = await getDeviceIdFromCookies();
    }

    if (!deviceId) {
      return NextResponse.json({ chats: [] });
    }

    const chats = await prisma.chatSession.findMany({
      where: { deviceId },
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

    if (!deviceId) {
      return NextResponse.json(
        { error: "Device ID missing" },
        { status: 400 }
      );
    }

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
