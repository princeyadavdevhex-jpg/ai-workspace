"use client";

import * as React from "react";
import { useState, useCallback } from "react";
import { FileText, FileJson, Code2, LayoutGrid, MonitorPlay, Image, File, X, ChevronLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { TextEditor } from "@/components/editors/TextEditor";
import { SheetEditor } from "@/components/editors/SheetEditor";
import { SlideEditor } from "@/components/editors/SlideEditor";
import { MediaViewer } from "@/components/editors/MediaViewer";
import { TodoView } from "@/components/editors/TodoView";

export interface CenterStageProps {
  files: any[];
  activePath: string | null;
  fileContents: Record<string, string>;
  onWrite: (path: string, content: string) => void;
  onDelete: (path: string) => void;
  onSetActivePath: (path: string | null) => void;
}

function editorFor(path: string) {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  if (path.endsWith(".sheet.json") || ext === "csv" || ext === "xlsx") return "sheet";
  if (path.endsWith(".slide.json")) return "slide";
  if (ext === "md" || ext === "txt" || ext === "json" || ext === "ts" || ext === "tsx" || ext === "js" || ext === "jsx" || ext === "py" || ext === "html" || ext === "css") return "text";
  if (ext === "png" || ext === "jpg" || ext === "jpeg" || ext === "webp" || ext === "svg" || ext === "pdf" || ext === "mp3" || ext === "wav" || ext === "mp4" || ext === "webm") return "media";
  if (path === "todos.json") return "todo";
  return "text";
}

export function CenterStage({ files, activePath, fileContents, onWrite, onDelete, onSetActivePath }: CenterStageProps) {
  const [tabs, setTabs] = useState<string[]>([]);

  const openFile = useCallback((path: string) => {
    if (!tabs.includes(path)) setTabs((prev) => [...prev, path]);
    onSetActivePath(path);
  }, [tabs, onSetActivePath]);

  const closeTab = useCallback((path: string) => {
    setTabs((prev) => prev.filter((p) => p !== path));
    if (activePath === path) {
      const remaining = tabs.filter((p) => p !== path);
      onSetActivePath(remaining.length ? remaining[0] : null);
    }
  }, [tabs, activePath, onSetActivePath]);

  const content = activePath ? (fileContents[activePath] ?? "") : "";
  const kind = activePath ? editorFor(activePath) : "text";

  return (
    <div className="h-full flex flex-col overflow-hidden bg-[#0a0a0a]">
      <div className="h-9 border-b border-border flex items-center px-3 shrink-0 overflow-x-auto">
        {tabs.length === 0 ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <File className="w-3 h-3" />
            <span>No file open</span>
          </div>
        ) : (
          <Tabs defaultValue={activePath ?? ""} onValueChange={(v) => { if (v) openFile(v); }}>
            <TabsList className="gap-1">
              {tabs.map((path) => {
                const kind = editorFor(path);
                const icons: Record<string, React.ReactNode> = {
                  text: <FileText className="w-3 h-3" />,
                  sheet: <LayoutGrid className="w-3 h-3" />,
                  slide: <MonitorPlay className="w-3 h-3" />,
                  media: <Image className="w-3 h-3" />,
                  todo: <FileText className="w-3 h-3" />,
                };
                const name = path.split("/").pop() ?? path;
                return (
                  <TabsTrigger key={path} value={path} className="px-2" onClick={(e) => { e.stopPropagation(); openFile(path); }}>
                    <div className="flex items-center gap-1">
                      {icons[kind]}
                      <span className="text-xs truncate max-w-[140px]">{name}</span>
                    </div>
                    <X className="w-2.5 h-2.5 ml-1 text-muted-foreground hover:text-foreground" onClick={(e) => { e.stopPropagation(); closeTab(path); }} />
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>
        )}
        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => { if (activePath) { const c = window.prompt(`New content for ${activePath}:`, content); if (c !== null) onWrite(activePath, c); } }} className="h-6 w-6 p-0" title="Edit content">
            <Save className="w-3 h-3" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => { if (activePath && window.confirm(`Delete ${activePath}?`)) onDelete(activePath); }} className="h-6 w-6 p-0" title="Delete file">
            <X className="w-3 h-3" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative">
        {activePath ? (
          <div className="h-full w-full overflow-auto p-4">
            {kind === "sheet" ? <SheetEditor path={activePath} content={content} onWrite={(c) => onWrite(activePath, c)} files={files} /> : null}
            {kind === "slide" ? <SlideEditor path={activePath} content={content} onWrite={(c) => onWrite(activePath, c)} /> : null}
            {kind === "media" ? <MediaViewer path={activePath} content={content} /> : null}
            {kind === "todo" ? <TodoView path={activePath} content={content} onWrite={(c) => onWrite(activePath, c)} /> : null}
            {kind === "text" ? <TextEditor path={activePath} content={content} onWrite={(c) => onWrite(activePath, c)} /> : null}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
            <p className="text-sm">Select a file from the sidebar to begin.</p>
          </div>
        )}
      </div>
    </div>
  );
}
