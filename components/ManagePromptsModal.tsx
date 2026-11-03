"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Edit2, Trash2, Check, BookOpen } from "lucide-react";

export interface SystemPrompt {
  id: string;
  name: string;
  content: string;
  createdAt?: string | Date;
}

interface ManagePromptsModalProps {
  isOpen: boolean;
  onClose: () => void;
  activePromptId: string | null;
  onSelectPrompt: (promptId: string | null) => Promise<void>;
  onError: (msg: string) => void;
}

export const ManagePromptsModal: React.FC<ManagePromptsModalProps> = ({
  isOpen,
  onClose,
  activePromptId,
  onSelectPrompt,
  onError,
}) => {
  const [prompts, setPrompts] = useState<SystemPrompt[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState<string | null>(null); // promptId or 'new'
  const [formName, setFormName] = useState("");
  const [formContent, setFormContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Fetch prompts on modal open
  useEffect(() => {
    if (isOpen) {
      fetchPrompts();
    }
  }, [isOpen]);

  const fetchPrompts = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/prompts");
      if (!res.ok) throw new Error("Failed to load system prompts");
      const data = await res.json();
      setPrompts(data.prompts || []);
    } catch (err: unknown) {
      console.error(err);
      onError("Failed to fetch system prompts.");
    } finally {
      setIsLoading(false);
    }
  };

  const startAddNew = () => {
    setIsEditing("new");
    setFormName("");
    setFormContent("");
  };

  const startEdit = (prompt: SystemPrompt) => {
    setIsEditing(prompt.id);
    setFormName(prompt.name);
    setFormContent(prompt.content);
  };

  const cancelEdit = () => {
    setIsEditing(null);
    setFormName("");
    setFormContent("");
  };

  const savePrompt = async () => {
    if (!formName.trim() || !formContent.trim()) {
      onError("Please provide both a prompt name and prompt content.");
      return;
    }

    try {
      setIsSaving(true);
      if (isEditing === "new") {
        const res = await fetch("/api/prompts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: formName, content: formContent }),
        });
        if (!res.ok) throw new Error("Failed to create prompt");
      } else if (isEditing) {
        const res = await fetch(`/api/prompts/${isEditing}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: formName, content: formContent }),
        });
        if (!res.ok) throw new Error("Failed to update prompt");
      }

      await fetchPrompts();
      cancelEdit();
    } catch (err: unknown) {
      console.error(err);
      onError("Failed to save system prompt.");
    } finally {
      setIsSaving(false);
    }
  };

  const deletePrompt = async (id: string) => {
    if (!confirm("Are you sure you want to delete this system prompt?")) return;
    try {
      const res = await fetch(`/api/prompts/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete prompt");

      if (activePromptId === id) {
        await onSelectPrompt(null);
      }
      await fetchPrompts();
    } catch (err: unknown) {
      console.error(err);
      onError("Failed to delete system prompt.");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl max-h-[85vh] flex flex-col p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <BookOpen className="h-5 w-5 text-sauna-700" />
            <span>Manage System Prompts</span>
          </DialogTitle>
          <DialogDescription>
            Select a prompt persona for the Saunamees assistant, or create custom prompts.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-1 my-2 space-y-4">
          {/* Add / Edit Form */}
          {isEditing ? (
            <div className="rounded-xl border border-sauna-200 bg-sauna-50/50 p-4 space-y-3">
              <h4 className="text-sm font-semibold text-sauna-900">
                {isEditing === "new" ? "Create System Prompt" : "Edit System Prompt"}
              </h4>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Name</label>
                <Input
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Saunamees – Eco Expert"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Content / Persona Instructions</label>
                <textarea
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="You are Saunamees, focusing on..."
                  className="w-full min-h-[100px] rounded-lg border border-slate-300 p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sauna-600"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <Button variant="outline" size="sm" onClick={cancelEdit} disabled={isSaving}>
                  Cancel
                </Button>
                <Button size="sm" onClick={savePrompt} disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Prompt"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Available Prompts ({prompts.length})
              </span>
              <Button size="sm" variant="outline" onClick={startAddNew} className="gap-1 text-xs">
                <Plus className="h-3.5 w-3.5" />
                <span>New Prompt</span>
              </Button>
            </div>
          )}

          {/* None / Default Option */}
          {!isEditing && (
            <div
              onClick={() => onSelectPrompt(null)}
              className={`flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer ${
                activePromptId === null
                  ? "border-sauna-600 bg-sauna-50/60 shadow-xs ring-1 ring-sauna-600"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <div>
                <div className="font-semibold text-sm text-slate-900">Default Saunamees</div>
                <div className="text-xs text-slate-500 line-clamp-1">
                  Balanced friendly assistant for general advice, orders, and recommendations.
                </div>
              </div>
              {activePromptId === null && (
                <div className="h-6 w-6 rounded-full bg-sauna-700 text-white flex items-center justify-center shrink-0">
                  <Check className="h-4 w-4" />
                </div>
              )}
            </div>
          )}

          {/* Prompts List */}
          {!isEditing && isLoading ? (
            <div className="text-center py-6 text-sm text-slate-500">Loading prompts...</div>
          ) : !isEditing && (
            <div className="space-y-2">
              {prompts.map((prompt) => {
                const isSelected = activePromptId === prompt.id;
                return (
                  <div
                    key={prompt.id}
                    onClick={() => onSelectPrompt(prompt.id)}
                    className={`group relative flex items-start justify-between p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? "border-sauna-600 bg-sauna-50/60 shadow-xs ring-1 ring-sauna-600"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="pr-12 min-w-0">
                      <div className="font-semibold text-sm text-slate-900 flex items-center gap-2">
                        <span>{prompt.name}</span>
                      </div>
                      <div className="text-xs text-slate-600 mt-1 line-clamp-2">
                        {prompt.content}
                      </div>
                    </div>

                    <div className="absolute right-3 top-3 flex items-center gap-1">
                      {isSelected && (
                        <div className="h-6 w-6 rounded-full bg-sauna-700 text-white flex items-center justify-center mr-1">
                          <Check className="h-4 w-4" />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          startEdit(prompt);
                        }}
                        className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                        title="Edit prompt"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deletePrompt(prompt.id);
                        }}
                        className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50"
                        title="Delete prompt"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
