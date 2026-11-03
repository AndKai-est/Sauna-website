"use client";

import React, { useState, useRef, useEffect } from "react";
import { Paperclip, Send, Trash2, X, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface InputAreaProps {
  onSendMessage: (text: string) => Promise<void>;
  onClearChat: () => Promise<void>;
  isWaiting: boolean;
  hasMessages: boolean;
}

export const InputArea: React.FC<InputAreaProps> = ({
  onSendMessage,
  onClearChat,
  isWaiting,
  hasMessages,
}) => {
  const [text, setText] = useState("");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea height as text grows
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        180
      )}px`;
    }
  }, [text]);

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed && !attachedFile) return;
    if (isWaiting) return;

    let messageToSend = trimmed;
    if (attachedFile) {
      messageToSend = trimmed
        ? `${trimmed} [Attached: ${attachedFile.name}]`
        : `[Attached: ${attachedFile.name}]`;
    }

    setText("");
    setAttachedFile(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    await onSendMessage(messageToSend);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAttachedFile(e.target.files[0]);
    }
  };

  const confirmClear = async () => {
    try {
      setIsClearing(true);
      await onClearChat();
    } finally {
      setIsClearing(false);
      setShowClearConfirm(false);
    }
  };

  return (
    <footer className="border-t border-slate-200 bg-white/95 backdrop-blur p-3 md:p-4 shadow-lg">
      <div className="max-w-4xl mx-auto w-full space-y-2">
        {/* Attachment Banner */}
        {attachedFile && (
          <div className="flex items-center gap-2 rounded-lg bg-sauna-50 border border-sauna-200 px-3 py-1.5 text-xs text-sauna-900 w-fit animate-in fade-in">
            <Paperclip className="h-3.5 w-3.5 text-sauna-600 shrink-0" />
            <span className="font-medium truncate max-w-[240px]">
              {attachedFile.name}
            </span>
            <button
              type="button"
              onClick={() => setAttachedFile(null)}
              className="p-0.5 hover:bg-sauna-200 rounded text-sauna-700"
              title="Remove attachment"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Textarea Input Container */}
        <div className="relative flex items-end gap-2 rounded-2xl border border-slate-300 bg-slate-50 p-2 focus-within:border-sauna-600 focus-within:bg-white focus-within:ring-2 focus-within:ring-sauna-600/20 transition-all">
          {/* File Picker Trigger */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => fileInputRef.current?.click()}
            className="h-9 w-9 text-slate-500 hover:text-sauna-700 hover:bg-sauna-50 rounded-xl shrink-0"
            title="Attach file (mock)"
            disabled={isWaiting}
          >
            <Paperclip className="h-5 w-5" />
          </Button>

          {/* Auto-expanding Multiline Textarea */}
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message... (Shift+Enter for new line)"
            rows={1}
            disabled={isWaiting}
            className="flex-1 bg-transparent border-0 p-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none resize-none max-h-[180px] leading-relaxed"
          />

          {/* Clear Chat Secondary Button (Visible if chat has messages) */}
          {hasMessages && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setShowClearConfirm(true)}
              className="h-9 w-9 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl shrink-0"
              title="Clear Chat Messages"
              disabled={isWaiting}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}

          {/* Primary Send Button */}
          <Button
            type="button"
            onClick={handleSend}
            disabled={(!text.trim() && !attachedFile) || isWaiting}
            className="h-9 w-9 p-0 bg-sauna-700 hover:bg-sauna-800 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl shadow-xs shrink-0 flex items-center justify-center transition-all"
            title="Send Message"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Clear Chat Confirm Dialog */}
      <Dialog open={showClearConfirm} onOpenChange={setShowClearConfirm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              <span>Clear All Messages in Chat?</span>
            </DialogTitle>
            <DialogDescription>
              This will remove all message history for this chat session. The chat session itself will remain.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setShowClearConfirm(false)}
              disabled={isClearing}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmClear}
              disabled={isClearing}
            >
              {isClearing ? "Clearing..." : "Clear Messages"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </footer>
  );
};
