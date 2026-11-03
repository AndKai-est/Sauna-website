"use client";

import React from "react";
import { AlertCircle, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ToastErrorProps {
  message: string | null;
  onRetry?: () => void;
  onDismiss: () => void;
}

export const ToastError: React.FC<ToastErrorProps> = ({
  message,
  onRetry,
  onDismiss,
}) => {
  if (!message) return null;

  return (
    <div className="fixed bottom-20 right-4 z-50 flex max-w-md items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 shadow-xl text-red-900 animate-in slide-in-from-bottom-5">
      <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
      <div className="flex-1 text-sm font-medium">{message}</div>
      <div className="flex items-center gap-2 shrink-0">
        {onRetry && (
          <Button
            size="sm"
            variant="outline"
            onClick={onRetry}
            className="h-8 gap-1.5 border-red-300 bg-white text-red-800 hover:bg-red-100 text-xs font-semibold"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </Button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          className="p-1 text-red-500 hover:bg-red-100 rounded-lg transition-colors"
          title="Dismiss error"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
