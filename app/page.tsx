"use client";

import * as React from "react";
import { useState, useEffect, useCallback } from "react";
import { TopBar } from "@/components/shell/TopBar";
import { LeftSidebar } from "@/components/shell/LeftSidebar";
import { CenterStage } from "@/components/shell/CenterStage";
import { RightDrawer } from "@/components/shell/RightDrawer";
import { SettingsModal } from "@/components/settings/SettingsModal";
import { loadSettings, AiSettings } from "@/lib/ai";
import { hfStorage } from "@/lib/hf";

type FileNode = {
  path: string;
  name: string;
  type: "file" | "folder";
  size?: number;
};

export default function Page() {
  const [files, setFiles] = useState<FileNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePath, setActivePath] = useState<string | null>(null);
  const [fileContents, setFileContents] = useState<Record<string, string>>({});
  const [unsaved, setUnsaved] = useState<Set<string>>(new Set());
  const [syncStatus, setSyncStatus] = useState<"saved" | "unsaved" | "syncing">("saved");
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<AiSettings>(loadSettings());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const list = await hfStorage.list();
        setFiles(list);
      } catch {
        setFiles([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const handleWrite = useCallback(async (path: string, content: string) => {
    setFileContents((prev) => ({ ...prev, [path]: content }));
    setUnsaved((prev) => new Set([...prev, path]));
    setSyncStatus("unsaved");
  }, []);

  const handleDelete = useCallback(async (path: string) => {
    setFileContents((prev) => { const next = { ...prev }; delete next[path]; return next; });
    setUnsaved((prev) => { const next = new Set(prev); next.delete(path); return next; });
    setActivePath((cur) => cur === path ? null : cur);
    setSyncStatus("unsaved");
  }, []);

  const handleSyncPush = useCallback(async () => {
    setSyncStatus("syncing");
    try {
      const ops = Array.from(unsaved).map((path) => ({
        operation: "addOrUpdate" as const,
        path,
        content: fileContents[path] ?? "",
      }));
      await hfStorage.batch({ operations: ops, message: "Sync workspace edits" });
      setUnsaved(new Set());
      setSyncStatus("saved");
    } catch {
      setSyncStatus("saved");
    }
  }, [unsaved, fileContents]);

  const handleSyncPull = useCallback(async () => {
    setSyncStatus("syncing");
    try {
      const list = await hfStorage.list();
      setFiles(list);
      setSyncStatus("saved");
    } catch {
      setSyncStatus("saved");
    }
  }, []);

  return (
    <div className="flex h-screen overflow-hidden">
      <TopBar
        syncStatus={syncStatus}
        onSyncPush={handleSyncPush}
        onSyncPull={handleSyncPull}
        onSettingsToggle={() => setSettingsOpen(true)}
        onChatToggle={() => setDrawerOpen((d) => !d)}
      />
      <div className="flex h-full w-full">
        <aside className="hidden lg:flex h-full w-72 border-r border-border bg-[#0a0a0a]">
          <LeftSidebar files={files} activePath={activePath} onFileSelect={setActivePath} onWrite={handleWrite} onDelete={handleDelete} />
        </aside>
        <main className="flex-1 h-full overflow-hidden border-l border-border relative bg-[#0a0a0a]">
          <CenterStage
            files={files}
            activePath={activePath}
            fileContents={fileContents}
            onWrite={handleWrite}
            onDelete={handleDelete}
            onSetActivePath={setActivePath}
          />
        </main>
        <div className={`w-80 border-l border-border ${drawerOpen ? "" : "hidden lg:hidden"}`}>
          <RightDrawer open={drawerOpen} settings={settings} />
        </div>
      </div>
      <SettingsModal open={settingsOpen} onOpenChange={(o) => { setSettingsOpen(o); if (!o) setSettings(loadSettings()); }} />
    </div>
  );
}
