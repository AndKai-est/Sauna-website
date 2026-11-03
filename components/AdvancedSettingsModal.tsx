"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Sliders, Sparkles } from "lucide-react";

interface AdvancedSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  temperature: number;
  topP: number;
  onUpdateSettings: (temp: number, topP: number) => void;
}

export const AdvancedSettingsModal: React.FC<AdvancedSettingsModalProps> = ({
  isOpen,
  onClose,
  temperature: initialTemp,
  topP: initialTopP,
  onUpdateSettings,
}) => {
  const [localTemp, setLocalTemp] = useState<number>(initialTemp);
  const [localTopP, setLocalTopP] = useState<number>(initialTopP);

  useEffect(() => {
    setLocalTemp(initialTemp);
    setLocalTopP(initialTopP);
  }, [initialTemp, initialTopP, isOpen]);

  // Debounced update to parent / DB PATCH
  useEffect(() => {
    const handler = setTimeout(() => {
      if (localTemp !== initialTemp || localTopP !== initialTopP) {
        onUpdateSettings(localTemp, localTopP);
      }
    }, 400);

    return () => clearTimeout(handler);
  }, [localTemp, localTopP, initialTemp, initialTopP, onUpdateSettings]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <Sliders className="h-5 w-5 text-sauna-700" />
            <span>Advanced LLM Settings</span>
          </DialogTitle>
          <DialogDescription>
            Adjust output randomness and nucleus sampling parameters for the active chat session.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 my-4">
          {/* Temperature Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <label className="font-semibold text-slate-800 flex items-center gap-1.5">
                <span>Temperature</span>
                <span className="text-xs text-slate-400 font-normal">(Randomness)</span>
              </label>
              <span className="font-mono text-sm font-bold text-sauna-700 bg-sauna-50 px-2.5 py-0.5 rounded border border-sauna-200">
                {localTemp.toFixed(1)}
              </span>
            </div>
            <Slider
              value={[localTemp]}
              min={0.0}
              max={1.0}
              step={0.1}
              onValueChange={(val) => setLocalTemp(val[0])}
            />
            <div className="flex justify-between text-[11px] text-slate-600 font-medium">
              <span>0.0 (Precise / Focused)</span>
              <span>1.0 (Creative / Varied)</span>
            </div>
          </div>

          {/* Top-P Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <label className="font-semibold text-slate-800 flex items-center gap-1.5">
                <span>Top-P</span>
                <span className="text-xs text-slate-400 font-normal">(Nucleus Sampling)</span>
              </label>
              <span className="font-mono text-sm font-bold text-sauna-700 bg-sauna-50 px-2.5 py-0.5 rounded border border-sauna-200">
                {localTopP.toFixed(1)}
              </span>
            </div>
            <Slider
              value={[localTopP]}
              min={0.0}
              max={1.0}
              step={0.1}
              onValueChange={(val) => setLocalTopP(val[0])}
            />
            <div className="flex justify-between text-[11px] text-slate-600 font-medium">
              <span>0.0 (Strict probability)</span>
              <span>1.0 (Full spectrum)</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
