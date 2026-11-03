"use client";

import React, { useState, useEffect, useCallback } from "react";
import { SidebarContent, ChatSessionItem } from "@/components/SidebarContent";
import { TopBar } from "@/components/TopBar";
import { ChatWindow, MessageItem } from "@/components/ChatWindow";
import { InputArea } from "@/components/InputArea";
import { ManagePromptsModal } from "@/components/ManagePromptsModal";
import { AdvancedSettingsModal } from "@/components/AdvancedSettingsModal";
import { ToastError } from "@/components/ToastError";

export default function Home() {
  const [chats, setChats] = useState<ChatSessionItem[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  // Active chat details
  const [activeModel, setActiveModel] = useState<string>("ChatGPT");
  const [activeTemp, setActiveTemp] = useState<number>(0.7);
  const [activeTopP, setActiveTopP] = useState<number>(1.0);
  const [activePromptId, setActivePromptId] = useState<string | null>(null);
  const [activePromptName, setActivePromptName] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);

  // Loading & Async states
  const [isLoadingChats, setIsLoadingChats] = useState<boolean>(true);
  const [isLoadingChat, setIsLoadingChat] = useState<boolean>(false);
  const [isWaiting, setIsWaiting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastAction, setLastAction] = useState<(() => void) | null>(null);

  // Modals
  const [isPromptsOpen, setIsPromptsOpen] = useState<boolean>(false);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState<boolean>(false);

  // Helper for friendly error toasts
  const showError = (msg?: string, retryFn?: () => void) => {
    setErrorMessage(
      msg || "We can't reach the server right now. Please try again in a moment."
    );
    if (retryFn) setLastAction(() => retryFn);
  };

  // 1. Fetch Chat List on Mount
  const fetchChats = useCallback(async () => {
    try {
      setIsLoadingChats(true);
      const res = await fetch("/api/chats");
      if (!res.ok) throw new Error("Failed to load chats");
      const data = await res.json();
      const chatList: ChatSessionItem[] = data.chats || [];
      setChats(chatList);

      if (chatList.length > 0) {
        // Default to first chat if none selected
        if (!activeChatId) {
          selectChatSession(chatList[0].id);
        }
      } else {
        // Create initial chat session if none exists
        createNewChatSession();
      }
    } catch (err) {
      console.error(err);
      showError("We can't reach the server right now. Please try again in a moment.", () => fetchChats());
    } finally {
      setIsLoadingChats(false);
    }
  }, [activeChatId]);

  useEffect(() => {
    fetchChats();
  }, []);

  // Chats are shared across devices: refresh the sidebar list whenever this tab comes back into view
  useEffect(() => {
    const refreshList = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/chats");
        if (!res.ok) return;
        const data = await res.json();
        setChats(data.chats || []);
      } catch {
        // Ignore: the next refresh or an explicit action will surface connection errors
      }
    };
    document.addEventListener("visibilitychange", refreshList);
    window.addEventListener("focus", refreshList);
    return () => {
      document.removeEventListener("visibilitychange", refreshList);
      window.removeEventListener("focus", refreshList);
    };
  }, []);

  // 2. Select & Load a Chat Session
  const selectChatSession = async (id: string) => {
    try {
      setActiveChatId(id);
      setIsLoadingChat(true);
      const res = await fetch(`/api/chats/${id}`);
      if (!res.ok) throw new Error("Failed to fetch chat details");
      const data = await res.json();
      const chat = data.chat;

      if (chat) {
        setActiveModel(chat.model || "ChatGPT");
        setActiveTemp(chat.temperature ?? 0.7);
        setActiveTopP(chat.topP ?? 1.0);
        setActivePromptId(chat.systemPromptId || null);
        setActivePromptName(chat.systemPrompt?.name || null);
        setMessages(chat.messages || []);
      }
    } catch (err) {
      console.error(err);
      showError("Failed to load chat session.", () => selectChatSession(id));
    } finally {
      setIsLoadingChat(false);
    }
  };

  // 3. Create a New Chat Session
  const createNewChatSession = async (promptId?: string | null) => {
    try {
      const res = await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ systemPromptId: promptId || null }),
      });
      if (!res.ok) throw new Error("Failed to create chat");
      const data = await res.json();
      const newChat = data.chat;

      setChats((prev) => [newChat, ...prev]);
      setActiveChatId(newChat.id);
      setActiveModel(newChat.model || "ChatGPT");
      setActiveTemp(newChat.temperature ?? 0.7);
      setActiveTopP(newChat.topP ?? 1.0);
      setActivePromptId(newChat.systemPromptId || null);
      setActivePromptName(newChat.systemPrompt?.name || null);
      setMessages([]);
    } catch (err) {
      console.error(err);
      showError("Failed to create new chat session.");
    }
  };

  // 4. Delete Chat Session
  const deleteChatSession = async (id: string) => {
    try {
      const res = await fetch(`/api/chats/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete chat");

      const remainingChats = chats.filter((c) => c.id !== id);
      setChats(remainingChats);

      if (activeChatId === id) {
        if (remainingChats.length > 0) {
          selectChatSession(remainingChats[0].id);
        } else {
          createNewChatSession();
        }
      }
    } catch (err) {
      console.error(err);
      showError("Failed to delete chat session.");
    }
  };

  // 5. Send Message to Assistant
  const handleSendMessage = async (text: string) => {
    if (!activeChatId) return;

    // Create optimistic user message
    const tempUserMsgId = `user-${Date.now()}`;
    const userMsg: MessageItem = {
      id: tempUserMsgId,
      role: "user",
      content: text,
      createdAt: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsWaiting(true);

    try {
      const res = await fetch(`/api/chats/${activeChatId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });

      if (!res.ok) throw new Error("Failed to send message");
      const data = await res.json();

      const userMsgFinal: MessageItem = data.userMessage;
      const assistantMsgFinal: MessageItem = data.assistantMessage;

      // Replace optimistic message with final user & assistant messages
      setMessages((prev) =>
        prev.map((m) => (m.id === tempUserMsgId ? userMsgFinal : m)).concat(assistantMsgFinal)
      );

      // Update title in chat list if changed
      if (data.title) {
        setChats((prev) =>
          prev.map((c) =>
            c.id === activeChatId
              ? { ...c, title: data.title, updatedAt: new Date() }
              : c
          )
        );
      }
    } catch (err) {
      console.error(err);
      showError("We can't reach the server right now. Please try again in a moment.", () =>
        handleSendMessage(text)
      );
    } finally {
      setIsWaiting(false);
    }
  };

  // 6. Clear Chat Messages
  const handleClearChat = async () => {
    if (!activeChatId) return;
    try {
      const res = await fetch(`/api/chats/${activeChatId}/messages`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to clear chat");

      setMessages([]);
      setChats((prev) =>
        prev.map((c) =>
          c.id === activeChatId ? { ...c, title: "New chat" } : c
        )
      );
    } catch (err) {
      console.error(err);
      showError("Failed to clear chat messages.");
    }
  };

  // 7. Update Model
  const handleModelChange = async (newModel: string) => {
    setActiveModel(newModel);
    if (!activeChatId) return;
    try {
      await fetch(`/api/chats/${activeChatId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: newModel }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  // 8. Select Active Prompt for Chat
  const handleSelectPrompt = async (promptId: string | null) => {
    setActivePromptId(promptId);
    if (!activeChatId) return;
    try {
      const res = await fetch(`/api/chats/${activeChatId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ systemPromptId: promptId }),
      });
      if (!res.ok) throw new Error("Failed to set prompt");
      const data = await res.json();
      setActivePromptName(data.chat.systemPrompt?.name || null);
    } catch (err) {
      console.error(err);
      showError("Failed to update system prompt.");
    }
  };

  // 9. Update Advanced Settings (Temperature & Top-P)
  const handleUpdateAdvancedSettings = async (
    temp: number,
    topP: number
  ) => {
    setActiveTemp(temp);
    setActiveTopP(topP);
    if (!activeChatId) return;
    try {
      await fetch(`/api/chats/${activeChatId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ temperature: temp, topP: topP }),
      });
    } catch (err) {
      console.error(err);
      showError("Failed to update advanced settings.");
    }
  };

  return (
    <div className="flex h-full w-full overflow-hidden bg-slate-50">
      {/* Fixed Desktop Left Sidebar (~260px) */}
      <aside className="hidden md:block w-[260px] h-full shrink-0 border-r border-slate-800">
        <SidebarContent
          chats={chats}
          activeChatId={activeChatId}
          onSelectChat={selectChatSession}
          onNewChat={() => createNewChatSession()}
          onDeleteChat={deleteChatSession}
          isLoading={isLoadingChats}
        />
      </aside>

      {/* Main Right Panel (Flex-Grow) */}
      <main className="flex flex-1 flex-col h-full min-w-0 overflow-hidden relative">
        {/* Top Navigation Bar */}
        <TopBar
          currentModel={activeModel}
          onModelChange={handleModelChange}
          onOpenPrompts={() => setIsPromptsOpen(true)}
          onOpenAdvanced={() => setIsAdvancedOpen(true)}
          chats={chats}
          activeChatId={activeChatId}
          onSelectChat={selectChatSession}
          onNewChat={() => createNewChatSession()}
          onDeleteChat={deleteChatSession}
          isLoadingChats={isLoadingChats}
          activePromptName={activePromptName}
        />

        {/* Chat History Window */}
        <ChatWindow
          messages={messages}
          isWaiting={isWaiting}
          isLoadingChat={isLoadingChat}
          onSendChip={handleSendMessage}
        />

        {/* Fixed Input Area */}
        <InputArea
          onSendMessage={handleSendMessage}
          onClearChat={handleClearChat}
          isWaiting={isWaiting}
          hasMessages={messages.length > 0}
        />
      </main>

      {/* System Prompts Modal */}
      <ManagePromptsModal
        isOpen={isPromptsOpen}
        onClose={() => setIsPromptsOpen(false)}
        activePromptId={activePromptId}
        onSelectPrompt={handleSelectPrompt}
        onError={(msg) => showError(msg)}
      />

      {/* Advanced Settings Modal */}
      <AdvancedSettingsModal
        isOpen={isAdvancedOpen}
        onClose={() => setIsAdvancedOpen(false)}
        temperature={activeTemp}
        topP={activeTopP}
        onUpdateSettings={handleUpdateAdvancedSettings}
      />

      {/* Global Error Toast with Retry */}
      <ToastError
        message={errorMessage}
        onRetry={lastAction || undefined}
        onDismiss={() => setErrorMessage(null)}
      />
    </div>
  );
}
