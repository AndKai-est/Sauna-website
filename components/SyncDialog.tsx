"use client";

import React, { useState } from "react";
import { Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface SyncDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const SyncDialog: React.FC<SyncDialogProps> = ({ open, onOpenChange }) => {
  const [code, setCode] = useState<string | null>(null);
  const [entered, setEntered] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setCode(null);
      setEntered("");
      setError(null);
    }
    onOpenChange(next);
  };

  const createCode = async () => {
    try {
      setBusy(true);
      setError(null);
      const res = await fetch("/api/sync", { method: "POST" });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setCode(data.code);
    } catch {
      setError("Could not create a code. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const redeemCode = async () => {
    try {
      setBusy(true);
      setError(null);
      const res = await fetch("/api/sync/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: entered }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not use that code.");
        return;
      }
      window.location.reload();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-sauna-700" />
            Sync your devices
          </DialogTitle>
          <DialogDescription>
            Open your chats on another phone or computer. The code works once and expires in 10 minutes.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-800">On this device: get a code</h3>
            {code ? (
              <div className="rounded-lg border border-sauna-200 bg-sauna-50 p-4 text-center">
                <div className="font-mono text-2xl font-bold tracking-widest text-sauna-800">
                  {code.slice(0, 4)}-{code.slice(4)}
                </div>
                <p className="mt-1 text-xs text-slate-600">Enter it on the other device.</p>
              </div>
            ) : (
              <Button onClick={createCode} disabled={busy} className="w-full bg-sauna-700 hover:bg-sauna-800 text-white">
                Show sync code
              </Button>
            )}
          </section>

          <section className="space-y-2 border-t border-slate-200 pt-4">
            <h3 className="text-sm font-semibold text-slate-800">On the other device: enter the code</h3>
            <p className="text-xs text-slate-600">
              Chats already on this device will be merged into the synced history.
            </p>
            <div className="flex gap-2">
              <Input
                value={entered}
                onChange={(e) => setEntered(e.target.value)}
                placeholder="XXXX-XXXX"
                autoCapitalize="characters"
                autoComplete="off"
                className="font-mono uppercase tracking-widest"
              />
              <Button onClick={redeemCode} disabled={busy || !entered.trim()} variant="outline">
                Sync
              </Button>
            </div>
          </section>

          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
};
