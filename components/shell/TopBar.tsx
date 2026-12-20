"use client";

import * as React from "react";
import { useState } from "react";
import { Folder, Settings, Mail, Activity, CheckCircle2, X, Type, List, BarChart3, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export interface TopBarProps {
  syncStatus: "saved" | "unsaved" | "syncing";
  onSyncPush: () => void;
  onSyncPull: () => void;
  onSettingsToggle: () => void;
  onChatToggle: () => void;
}

const statusLabel: Record<string, string> = {
  saved: "Saved",
  unsaved: "Unsaved",
  syncing: "Syncing",
};

const statusColor: Record<string, string> = {
  saved: "text-green-400",
  unsaved: "text-orange-400",
  syncing: "text-blue-400",
};

export function TopBar({ syncStatus, onSyncPush, onSyncPull, onSettingsToggle, onChatToggle }: TopBarProps) {
  const [openSearch, setOpenSearch] = useState(false);
  const [query, setQuery] = useState("");

  return (
    <header className="h-12 border-b border-border bg-[#0a0a0a]/80 backdrop-blur flex items-center justify-between px-4 shrink-0 z-20">
      <div className="flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-orange-500" />
          <span className="text-xs font-mono font-bold tracking-wider text-orange-500">AI<span className="text-foreground/70">Workspace</span></span>
        </div>
        <Separator orientation="vertical" className="h-4 mx-1" />
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Activity className="w-3 h-3" />
          <span>v1.0.0</span>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-1 max-w-xl">
        <div className="relative w-full">
          <input
            type="text"
            placeholder="Search files... (Cmd+P)"
            className="w-full h-8 rounded-sm border border-input bg-[#111111] px-3 py-1 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-orange-500"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground">
            <Folder className="w-4 h-4" />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-sm border border-border bg-[#111111] text-xs">
          <span className={`w-2 h-2 rounded-full ${statusColor[syncStatus]}`} />
          <span className="font-mono">{statusLabel[syncStatus]}</span>
        </div>
        <Button variant="outline" size="sm" onClick={onSyncPush} className="h-7 px-2 text-xs">
          <Mail className="w-3 h-3 mr-1" /> Sync to HF
        </Button>
        <Button variant="ghost" size="icon" onClick={onSettingsToggle} className="h-7 w-7" aria-label="Settings">
          <Settings className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={onChatToggle} className="h-7 w-7" aria-label="AI Chat">
          <Type className="w-4 h-4" />
        </Button>
      </div>
    </header>
  );
}
