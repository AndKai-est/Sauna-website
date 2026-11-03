import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDeviceIdFromCookies, getDeviceIdFromRequest } from "@/lib/device";
import { sendMessage } from "@/lib/ai";

export async function POST(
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
      include: { systemPrompt: true },
    });

    if (!chat || chat.deviceId !== deviceId) {
      return NextResponse.json(
        { error: "Chat session not found" },
        { status: 404 }
      );
    }

    const body = await req.json();
    const { content } = body;

    if (!content || typeof content !== "string" || !content.trim()) {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    const trimmedContent = content.trim();

    // 1. Create User Message
    const userMessage = await prisma.message.create({
      data: {
        sessionId: id,
        role: "user",
        content: trimmedContent,
      },
    });

    // Update title if it is still "New chat"
    let newTitle = chat.title;
    if (chat.title === "New chat") {
      newTitle =
        trimmedContent.length > 40
          ? trimmedContent.slice(0, 40) + "..."
          : trimmedContent;
    }

    await prisma.chatSession.update({
      where: { id },
      data: {
        title: newTitle,
        updatedAt: new Date(),
      },
    });

    // 2. Invoke Swappable AI Engine
    const assistantReply = await sendMessage(
      trimmedContent,
      chat.model,
      { temperature: chat.temperature, topP: chat.topP },
      { systemPrompt: chat.systemPrompt }
    );

    // 3. Create Assistant Message
    const assistantMessage = await prisma.message.create({
      data: {
        sessionId: id,
        role: "assistant",
        content: assistantReply,
      },
    });

    return NextResponse.json({
      userMessage,
      assistantMessage,
      title: newTitle,
    });
  } catch (error) {
    console.error("POST /api/chats/[id]/messages error:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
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

    const chat = await prisma.chatSession.findUnique({
      where: { id },
    });

    if (!chat || chat.deviceId !== deviceId) {
      return NextResponse.json(
        { error: "Chat session not found" },
        { status: 404 }
      );
    }

    await prisma.message.deleteMany({
      where: { sessionId: id },
    });

    // Reset title to "New chat"
    await prisma.chatSession.update({
      where: { id },
      data: {
        title: "New chat",
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/chats/[id]/messages error:", error);
    return NextResponse.json(
      { error: "Failed to clear chat messages" },
      { status: 500 }
    );
  }
}
