"use client";

import * as React from "react";
import { useState } from "react";
import { File, Search, Plus, List, Settings as SettingsIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Edit, Copy, Download, Trash2, FolderOpen } from "lucide-react";

export interface FileNode {
  path: string;
  name: string;
  type: "file" | "folder";
  size?: number;
}

export interface LeftSidebarProps {
  files: FileNode[];
  activePath: string | null;
  onFileSelect: (path: string | null) => void;
  onWrite: (path: string, content: string) => void;
  onDelete: (path: string) => void;
}

function FileNodeItem({ node, depth, activePath, onSelect, onAction }: { node: FileNode; depth: number; activePath: string | null; onSelect: (p: string) => void; onAction: (action: string, p: string) => void }) {
  const isActive = activePath === node.path;
  const [menuOpen, setMenuOpen] = useState(false);
  const ext = node.name.split(".").pop()?.toLowerCase();
  const isFolder = node.type === "folder";

  return (
    <div className="flex items-center gap-2 px-2 py-1.5 rounded-sm cursor-pointer text-sm select-none hover:bg-secondary transition-colors group" onClick={(e) => {
      e.stopPropagation();
      if (!isFolder) onSelect(node.path);
    }}>
      {isFolder ? (
        <>
          <div className={`w-4 h-4 flex-shrink-0 ml-${Math.min(depth, 4)} text-muted-foreground`}>
            <FolderOpen className="w-4 h-4" />
          </div>
          <span className="font-medium text-foreground">{node.name}</span>
        </>
      ) : (
        <>
          <div className={`w-4 h-4 flex-shrink-0 ml-${Math.min(depth, 4)}`}>
            <File className="w-4 h-4 text-muted-foreground" />
          </div>
          <span className={isActive ? "text-orange-500 font-medium" : "text-foreground/90"}>{node.name}</span>
        </>
      )}
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="ml-auto opacity-0 group-hover:opacity-100 h-6 w-6 p-0" aria-label="Actions">
            <MoreHorizontal className="w-3 h-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => { setMenuOpen(false); onSelect(node.path); }}><Edit className="w-4 h-4 mr-2" /> Open</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => { setMenuOpen(false); onAction("download", node.path); }}><Download className="w-4 h-4 mr-2" /> Download</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => { setMenuOpen(false); onAction("delete", node.path); }} className="text-orange-500"><Trash2 className="w-4 h-4 mr-2" /> Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function LeftSidebar({ files, activePath, onFileSelect, onWrite, onDelete }: LeftSidebarProps) {
  const [query, setQuery] = useState("");

  const filtered = files.filter((f) => f.name.toLowerCase().includes(query.toLowerCase()));

  const handleAction = (action: string, path: string) => {
    if (action === "delete") {
      if (window.confirm(`Delete ${path}?`)) onDelete(path);
    }
  };

  return (
    <div className="flex h-full flex-col border-r border-border bg-[#0a0a0a]">
      <div className="h-12 border-b border-border px-3 flex items-center gap-2">
        <div className="w-6 h-6 rounded-sm border border-border flex items-center justify-center text-xs">
          <File className="w-3 h-3" />
        </div>
        <span className="text-xs font-mono font-bold">Files</span>
      </div>

      <div className="px-2 py-2">
        <div className="relative mb-3">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Filter files"
            className="w-full h-8 pl-8 pr-3 rounded-sm border border-input bg-[#111111] px-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-orange-500"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <Separator className="my-2" />

        <div className="flex gap-1 text-xs text-muted-foreground mb-3">
          <button className="flex items-center gap-1 px-2 py-1 rounded hover:bg-secondary" title="Files">
            <File className="w-3 h-3" />
          </button>
          <button className="flex items-center gap-1 px-2 py-1 rounded hover:bg-secondary" title="To-Do">
            <List className="w-3 h-3" />
          </button>
          <button className="flex items-center gap-1 px-2 py-1 rounded hover:bg-secondary" title="Search">
            <Search className="w-3 h-3" />
          </button>
          <button className="flex items-center gap-1 px-2 py-1 rounded hover:bg-secondary" title="Settings">
            <SettingsIcon className="w-3 h-3" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          {filtered.length === 0 ? (
            <div className="px-2 py-2 text-xs text-muted-foreground">No files</div>
          ) : (
            <div className="space-y-0.5">
              {filtered.map((n) => (
                <FileNodeItem
                  key={n.path}
                  node={n}
                  depth={0}
                  activePath={activePath}
                  onSelect={onFileSelect}
                  onAction={handleAction}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-2 border-t border-border">
        <Button variant="outline" size="sm" onClick={() => { const p = window.prompt("New file path (e.g. notes/hello.md):"); if (p) onWrite(p, ""); }} className="w-full text-xs">
          <Plus className="w-3 h-3 mr-1" /> New File
        </Button>
      </div>
    </div>
  );
}
