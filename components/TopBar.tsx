"use client";

import React from "react";
import { Menu, ChevronDown, Sliders, BookOpen, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetTrigger, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { SidebarContent, ChatSessionItem } from "./SidebarContent";

interface TopBarProps {
  currentModel: string;
  onModelChange: (model: string) => void;
  onOpenPrompts: () => void;
  onOpenAdvanced: () => void;
  chats: ChatSessionItem[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => Promise<void>;
  isLoadingChats: boolean;
  activePromptName?: string | null;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentModel,
  onModelChange,
  onOpenPrompts,
  onOpenAdvanced,
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  isLoadingChats,
  activePromptName,
}) => {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/95 px-2 sm:px-4 backdrop-blur shadow-xs">
      {/* Left: Mobile Hamburger & Active Prompt Badge */}
      <div className="flex shrink-0 items-center gap-3">
        <div className="md:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open sidebar">
                <Menu className="h-6 w-6 text-slate-700" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 border-r-0 w-[280px]">
              <SheetTitle className="sr-only">Chat Navigation</SheetTitle>
              <SidebarContent
                chats={chats}
                activeChatId={activeChatId}
                onSelectChat={onSelectChat}
                onNewChat={onNewChat}
                onDeleteChat={onDeleteChat}
                isLoading={isLoadingChats}
                onCloseMobile={() => setMobileOpen(false)}
              />
            </SheetContent>
          </Sheet>
        </div>

        {/* Active System Prompt Indicator badge */}
        {activePromptName && (
          <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-sauna-50 border border-sauna-200 px-3 py-1 text-xs font-medium text-sauna-800">
            <BookOpen className="h-3.5 w-3.5 text-sauna-600" />
            <span className="truncate max-w-[160px]">{activePromptName}</span>
          </div>
        )}
      </div>

      {/* Right Controls: LLM Model, Manage Prompts, Advanced Settings */}
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
        {/* Model Selector Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 font-medium"
            >
              <Bot className="h-4 w-4 text-sauna-700" />
              <span className="truncate max-w-[72px] sm:max-w-none">{currentModel || "ChatGPT"}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem
              onClick={() => onModelChange("ChatGPT")}
              className="font-medium text-slate-800 flex justify-between"
            >
              <span>ChatGPT</span>
              <span className="text-[10px] text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded font-mono">Default</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Manage Prompts Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={onOpenPrompts}
          className="gap-1.5 border-slate-300 text-slate-700 hover:bg-slate-100"
          title="Manage System Prompts"
        >
          <BookOpen className="h-4 w-4 text-slate-600" />
          <span className="hidden sm:inline">Prompts</span>
        </Button>

        {/* Advanced Settings Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={onOpenAdvanced}
          className="gap-1.5 border-slate-300 text-slate-700 hover:bg-slate-100"
          title="Advanced Settings (Temperature, Top-P)"
        >
          <Sliders className="h-4 w-4 text-slate-600" />
          <span className="hidden sm:inline">Advanced</span>
        </Button>
      </div>
    </header>
  );
};
