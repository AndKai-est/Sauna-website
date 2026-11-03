"use client";

import React, { useState } from "react";
import { Plus, Trash2, Flame, MessageSquare, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SyncDialog } from "./SyncDialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export interface ChatSessionItem {
  id: string;
  title: string;
  updatedAt: string | Date;
  model: string;
  temperature: number;
  topP: number;
  systemPromptId?: string | null;
}

interface SidebarContentProps {
  chats: ChatSessionItem[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => Promise<void>;
  isLoading: boolean;
  onCloseMobile?: () => void;
}

export const SidebarContent: React.FC<SidebarContentProps> = ({
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  isLoading,
  onCloseMobile,
}) => {
  const [deletingChatId, setDeletingChatId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [syncOpen, setSyncOpen] = useState(false);

  const confirmDelete = async () => {
    if (!deletingChatId) return;
    try {
      setIsDeleting(true);
      await onDeleteChat(deletingChatId);
    } finally {
      setIsDeleting(false);
      setDeletingChatId(null);
    }
  };

  const formatDate = (dateInput: string | Date) => {
    const date = new Date(dateInput);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    if (isToday) {
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  };

  return (
    <div className="flex h-full w-full flex-col bg-slate-900 text-slate-100">
      {/* Brand Header */}
      <div className="flex items-center gap-3 border-b border-slate-800 p-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sauna-700 text-white shadow-md">
          <Flame className="h-6 w-6 text-amber-300 fill-amber-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">Sauna!</h1>
          <p className="text-xs text-amber-400 font-medium">Saunamees AI Expert</p>
        </div>
      </div>

      {/* Section Header */}
      <div className="px-4 pt-4 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Chat History
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        {isLoading ? (
          <div className="space-y-2 p-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-12 w-full animate-pulse rounded-lg bg-slate-800/60"
              />
            ))}
          </div>
        ) : chats.length === 0 ? (
          <div className="p-4 text-center text-sm text-slate-400">
            No chats yet. Start a new chat below!
          </div>
        ) : (
          chats.map((chat) => {
            const isActive = chat.id === activeChatId;
            return (
              <div
                key={chat.id}
                onClick={() => {
                  onSelectChat(chat.id);
                  if (onCloseMobile) onCloseMobile();
                }}
                className={`group relative flex items-center justify-between rounded-lg px-3 py-2.5 text-sm cursor-pointer transition-all ${
                  isActive
                    ? "bg-sauna-700/20 text-amber-300 font-medium border-l-4 border-sauna-500 shadow-sm"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1 pr-2">
                  <MessageSquare
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? "text-sauna-400" : "text-slate-500 group-hover:text-slate-300"
                    }`}
                  />
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="truncate leading-tight">
                      {chat.title || "New chat"}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {formatDate(chat.updatedAt)}
                    </span>
                  </div>
                </div>

                {/* Delete trash button on hover */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeletingChatId(chat.id);
                  }}
                  className="md:opacity-0 md:group-hover:opacity-100 p-2 md:p-1 rounded hover:bg-red-500/20 hover:text-red-400 text-slate-400 transition-opacity"
                  title="Delete chat"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Sticky Footer: New Chat */}
      <div className="border-t border-slate-800 p-4 space-y-2">
        <Button
          variant="ghost"
          onClick={() => setSyncOpen(true)}
          className="w-full text-slate-300 hover:bg-slate-800 hover:text-white flex items-center justify-center gap-2"
        >
          <Smartphone className="h-4 w-4" />
          <span>Sync devices</span>
        </Button>
        <Button
          onClick={() => {
            onNewChat();
            if (onCloseMobile) onCloseMobile();
          }}
          className="w-full bg-sauna-700 hover:bg-sauna-800 text-white font-medium py-2.5 shadow-md flex items-center justify-center gap-2"
        >
          <Plus className="h-5 w-5" />
          <span>New Chat</span>
        </Button>
      </div>

      <SyncDialog open={syncOpen} onOpenChange={setSyncOpen} />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deletingChatId)}
        onOpenChange={(open) => !open && setDeletingChatId(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Chat Session?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. All messages in this chat will be permanently deleted from the database.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setDeletingChatId(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete Chat"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
