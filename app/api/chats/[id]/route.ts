import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDeviceIdFromCookies, getDeviceIdFromRequest } from "@/lib/device";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    let deviceId = getDeviceIdFromRequest(req);
    if (!deviceId) {
      deviceId = await getDeviceIdFromCookies();
    }

    const chat = await prisma.chatSession.findUnique({
      where: { id },
      include: {
        systemPrompt: true,
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!chat || chat.deviceId !== deviceId) {
      return NextResponse.json(
        { error: "Chat session not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ chat });
  } catch (error) {
    console.error("GET /api/chats/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch chat session" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    let deviceId = getDeviceIdFromRequest(req);
    if (!deviceId) {
      deviceId = await getDeviceIdFromCookies();
    }

    const existingChat = await prisma.chatSession.findUnique({
      where: { id },
    });

    if (!existingChat || existingChat.deviceId !== deviceId) {
      return NextResponse.json(
        { error: "Chat session not found" },
        { status: 404 }
      );
    }

    const body = await req.json();
    const updateData: Record<string, unknown> = {};

    if (typeof body.title === "string") updateData.title = body.title;
    if (typeof body.model === "string") updateData.model = body.model;
    if (typeof body.temperature === "number")
      updateData.temperature = body.temperature;
    if (typeof body.topP === "number") updateData.topP = body.topP;
    if ("systemPromptId" in body)
      updateData.systemPromptId = body.systemPromptId || null;

    const chat = await prisma.chatSession.update({
      where: { id },
      data: updateData,
      include: {
        systemPrompt: true,
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    return NextResponse.json({ chat });
  } catch (error) {
    console.error("PATCH /api/chats/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update chat session" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    let deviceId = getDeviceIdFromRequest(req);
    if (!deviceId) {
      deviceId = await getDeviceIdFromCookies();
    }

    const existingChat = await prisma.chatSession.findUnique({
      where: { id },
    });

    if (!existingChat || existingChat.deviceId !== deviceId) {
      return NextResponse.json(
        { error: "Chat session not found" },
        { status: 404 }
      );
    }

    await prisma.chatSession.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/chats/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete chat session" },
      { status: 500 }
    );
  }
}
