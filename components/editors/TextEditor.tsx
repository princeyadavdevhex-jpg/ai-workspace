"use client";

import * as React from "react";
import { useState, useCallback } from "react";
import { FileText, Edit, Eye, Maximize2, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

export interface TextEditorProps {
  path: string;
  content: string;
  onWrite: (content: string) => void;
}

export function TextEditor({ path, content, onWrite }: TextEditorProps) {
  const [mode, setMode] = useState<"edit" | "preview" | "split">("edit");
  const [value, setValue] = React.useState(content);
  const [unsaved, setUnsaved] = useState(false);

  const ext = path.split(".").pop()?.toLowerCase() ?? "";

  const handleSave = useCallback(() => {
    onWrite(value);
    setUnsaved(false);
  }, [value, onWrite]);

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-2 mb-2 border-b border-border pb-1">
        <span className="text-xs font-mono text-muted-foreground">{path}</span>
        <div className="ml-auto flex gap-1">
          <Tabs value={mode} onValueChange={(v: string) => setMode(v as any)} className="bg-transparent border-none p-0">
            <TabsList className="gap-0 bg-transparent border-none p-0">
              <TabsTrigger value="edit" className="px-2 py-1 text-xs border-none bg-transparent hover:bg-secondary data-[state=active]:bg-background data-[state=active]:text-orange-500">
                <Edit className="w-3 h-3 mr-1" /> Edit
              </TabsTrigger>
              <TabsTrigger value="preview" className="px-2 py-1 text-xs border-none bg-transparent hover:bg-secondary data-[state=active]:bg-background data-[state=active]:text-orange-500">
                <Eye className="w-3 h-3 mr-1" /> Preview
              </TabsTrigger>
              <TabsTrigger value="split" className="px-2 py-1 text-xs border-none bg-transparent hover:bg-secondary data-[state=active]:bg-background data-[state=active]:text-orange-500">
                <Maximize2 className="w-3 h-3 mr-1" /> Split
              </TabsTrigger>
            </TabsList>
          </Tabs>
          {unsaved && (
            <Button variant="outline" size="sm" onClick={handleSave} className="h-7 px-2 text-xs">
              <Copy className="w-3 h-3 mr-1" /> Save
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-[#0a0a0a]">
        {mode === "edit" ? (
          <textarea
            className="w-full h-full p-3 text-sm font-mono text-foreground bg-transparent outline-none resize-none"
            value={value}
            onChange={(e) => { setValue(e.target.value); setUnsaved(true); }}
            spellCheck={false}
          />
        ) : mode === "preview" ? (
          <div className="p-4 prose prose-invert max-w-none text-foreground">{renderMarkdown(value)}</div>
        ) : (
          <div className="grid grid-cols-2 gap-4 h-full p-3">
            <div className="border-r border-border flex flex-col">
              <span className="text-xs text-muted-foreground mb-1">Edit</span>
              <textarea className="flex-1 w-full p-2 text-sm font-mono text-foreground bg-transparent outline-none resize-none" value={value} onChange={(e) => setValue(e.target.value)} spellCheck={false} />
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground mb-1">Preview</span>
              <div className="flex-1 overflow-auto p-2 prose prose-invert max-w-none text-foreground">{renderMarkdown(value)}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  function renderMarkdown(md: string): React.ReactNode {
    const lines = md.split("\n");
    return (
      <div>
        {lines.map((line, i) => {
          if (line.startsWith("# ")) return <h1 key={i} className="text-2xl font-bold mb-4">{line.slice(2)}</h1>;
          if (line.startsWith("## ")) return <h2 key={i} className="text-xl font-bold mb-3">{line.slice(3)}</h2>;
          if (line.startsWith("### ")) return <h3 key={i} className="text-lg font-bold mb-2">{line.slice(4)}</h3>;
          if (line.startsWith("- ")) return <ul key={i} className="list-disc pl-6 mb-2"><li>{line.slice(2)}</li></ul>;
          if (line.startsWith("```")) return <pre key={i} className="bg-secondary p-3 rounded mb-4 overflow-x-auto text-sm font-mono">{line}</pre>;
          return <p key={i} className="mb-2">{line}</p>;
        })}
      </div>
    );
  }
}
