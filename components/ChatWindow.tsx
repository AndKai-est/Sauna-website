"use client";

import React, { useEffect, useRef } from "react";
import { Flame, Bot, User, Sparkles, HelpCircle, Package, ShieldCheck, Armchair } from "lucide-react";
import ReactMarkdown, { type Components } from "react-markdown";

const markdownComponents: Components = {
  h3: ({ children }) => <h3 className="text-base font-semibold text-slate-900 mb-2">{children}</h3>,
  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="list-disc pl-5 mb-2 space-y-1 last:mb-0">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-5 mb-2 space-y-1 last:mb-0">{children}</ol>,
  strong: ({ children }) => <strong className="font-semibold text-slate-900">{children}</strong>,
};

export interface MessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string | Date;
}

interface ChatWindowProps {
  messages: MessageItem[];
  isWaiting: boolean;
  isLoadingChat: boolean;
  onSendChip: (chipText: string) => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  messages,
  isWaiting,
  isLoadingChat,
  onSendChip,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on message change or typing state
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isWaiting]);

  const formatTime = (dateInput: string | Date) => {
    const date = new Date(dateInput);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const suggestionChips = [
    {
      icon: Package,
      label: "Where is my order?",
      text: "Where is my order SA-1002?",
    },
    {
      icon: Flame,
      label: "Which sauna stove do I need?",
      text: "Which sauna stove size do I need for an 8 m³ room?",
    },
    {
      icon: ShieldCheck,
      label: "What are safe clearances?",
      text: "What are the safe clearances around a stove?",
    },
    {
      icon: Armchair,
      label: "Recommend a bench set",
      text: "Recommend a bench set for my sauna",
    },
  ];

  if (isLoadingChat) {
    return (
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 max-w-4xl mx-auto w-full">
        <div className="flex gap-3 animate-pulse">
          <div className="h-9 w-9 rounded-full bg-slate-200 shrink-0" />
          <div className="h-16 w-3/4 rounded-2xl bg-slate-100" />
        </div>
        <div className="flex justify-end gap-3 animate-pulse">
          <div className="h-12 w-1/2 rounded-2xl bg-sauna-200/50" />
          <div className="h-9 w-9 rounded-full bg-sauna-300 shrink-0" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 max-w-4xl mx-auto w-full">
      {/* Empty Chat Welcome View */}
      {messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center my-auto py-8 px-4">
          <div className="relative mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sauna-700 text-white shadow-xl ring-4 ring-sauna-100">
              <Flame className="h-10 w-10 text-amber-300 fill-amber-400" />
            </div>
            <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 tracking-tight mb-2">
            Welcome! I am Saunamees.
          </h2>
          <p className="text-sm text-slate-600 max-w-md mb-8 leading-relaxed">
            Your personal expert for building, outfitting, and enjoying saunas safely. Ask me anything about equipment, stove sizing, or tracking your order!
          </p>

          {/* Suggestion Chips */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
            {suggestionChips.map((chip, idx) => {
              const IconComp = chip.icon;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSendChip(chip.text)}
                  className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 bg-white text-left text-sm font-medium text-slate-800 shadow-xs hover:border-sauna-400 hover:bg-sauna-50/60 hover:text-sauna-900 transition-all cursor-pointer group"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 group-hover:bg-sauna-100 group-hover:text-sauna-700 text-slate-600 transition-colors shrink-0">
                    <IconComp className="h-4 w-4" />
                  </div>
                  <span className="leading-snug">{chip.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* Message Stream */
        messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={msg.id}
              className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
            >
              {!isUser && (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sauna-700 text-white shadow-xs shrink-0 mt-1">
                  <Flame className="h-5 w-5 text-amber-300 fill-amber-400" />
                </div>
              )}

              <div className={`flex flex-col max-w-[85%] sm:max-w-[75%] ${isUser ? "items-end" : "items-start"}`}>
                <div
                  className={`rounded-2xl px-4 py-3 text-sm shadow-xs leading-relaxed ${isUser ? "whitespace-pre-wrap" : ""} ${
                    isUser
                      ? "bg-sauna-700 text-white rounded-br-none"
                      : "bg-slate-100 text-slate-800 border border-slate-200/80 rounded-bl-none"
                  }`}
                >
                  {isUser ? (
                    msg.content
                  ) : (
                    <ReactMarkdown components={markdownComponents}>{msg.content}</ReactMarkdown>
                  )}
                </div>
                <span className="text-[11px] text-slate-600 font-medium px-1 mt-1">
                  {formatTime(msg.createdAt)}
                </span>
              </div>

              {isUser && (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-slate-200 shadow-xs shrink-0 mt-1">
                  <User className="h-5 w-5" />
                </div>
              )}
            </div>
          );
        })
      )}

      {/* Typing Indicator */}
      {isWaiting && (
        <div className="flex gap-3 justify-start items-center">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sauna-700 text-white shadow-xs shrink-0">
            <Flame className="h-5 w-5 text-amber-300 fill-amber-400" />
          </div>
          <div className="rounded-2xl rounded-bl-none bg-slate-100 px-4 py-3 text-slate-500 border border-slate-200/80 flex items-center gap-1.5 shadow-xs">
            <span className="text-xs font-medium mr-1 text-slate-600">Saunamees is typing</span>
            <span className="h-1.5 w-1.5 rounded-full bg-sauna-600 animate-bounce [animation-delay:-0.3s]" />
            <span className="h-1.5 w-1.5 rounded-full bg-sauna-600 animate-bounce [animation-delay:-0.15s]" />
            <span className="h-1.5 w-1.5 rounded-full bg-sauna-600 animate-bounce" />
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
};
