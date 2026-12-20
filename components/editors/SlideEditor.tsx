"use client";

import * as React from "react";
import { useState, useCallback, useEffect } from "react";
import { Plus, Trash2, Image, Save, Play, Maximize2, FileText, MonitorPlay } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export interface SlideEditorProps {
  path: string;
  content: string;
  onWrite: (content: string) => void;
}

export interface Slide { id: string; title: string; blocks: SlideBlock[]; }
export interface SlideBlock { id: string; type: "title" | "body" | "bullet" | "image"; content: string; x: number; y: number; w: number; h: number; }

export function SlideEditor({ path, content, onWrite }: SlideEditorProps) {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [unsaved, setUnsaved] = useState(false);
  const [presenting, setPresenting] = useState(false);

  useEffect(() => {
    try {
      const parsed = JSON.parse(content || "{}");
      if (parsed.slides && Array.isArray(parsed.slides)) setSlides(parsed.slides);
      else setSlides([{ id: "1", title: "Untitled", blocks: [] }]);
    } catch {
      setSlides([{ id: "1", title: "Untitled", blocks: [] }]);
    }
  }, [content]);

  const slide = slides[activeIndex];

  const serialize = useCallback(() => JSON.stringify({ slides }, null, 2), [slides]);

  useEffect(() => {
    if (unsaved) onWrite(serialize());
  }, [unsaved, serialize, onWrite]);

  const markDirty = useCallback(() => setUnsaved(true), []);

  if (presenting) {
    const s = slides[activeIndex];
    return (
      <div className="h-full bg-[#0a0a0a] flex items-center justify-center overflow-hidden" onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === " ") setActiveIndex((i) => Math.min(i + 1, slides.length - 1));
        if (e.key === "ArrowLeft") setActiveIndex((i) => Math.max(i - 1, 0));
        if (e.key === "Escape") setPresenting(false);
      }}>
        <div className="w-[1024px] h-[576px] border border-border p-6 bg-[#111111] relative overflow-hidden">
          <div className="absolute top-2 right-4 text-xs text-muted-foreground">{activeIndex + 1} / {slides.length}</div>
          <h1 className="text-4xl font-bold mb-6">{s?.title || ""}</h1>
          <div className="space-y-4">
            {s?.blocks.map((b) => {
              if (b.type === "title") return <h2 key={b.id} className="text-2xl font-semibold">{b.content}</h2>;
              if (b.type === "body") return <p key={b.id} className="text-lg">{b.content}</p>;
              if (b.type === "bullet") return <ul key={b.id} className="list-disc pl-6 space-y-1">{b.content.split("\n").map((l, i) => <li key={i}>{l}</li>)}</ul>;
              if (b.type === "image") return <div key={b.id} className="border border-border p-2">{b.content}</div>;
              return null;
            })}
          </div>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-muted-foreground">Press ESC to exit presentation</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col border border-border bg-[#0a0a0a]">
      <div className="h-10 border-b border-border flex items-center gap-2 px-2 shrink-0">
        <span className="text-xs font-mono text-muted-foreground">{path}</span>
        <div className="ml-auto flex gap-1">
          <Button variant="ghost" size="icon" onClick={() => setPresenting(true)} className="h-6 w-6 p-0" title="Present"><Play className="w-3 h-3" /></Button>
          <Button variant="outline" size="sm" onClick={() => { const id = crypto.randomUUID(); setSlides([...slides, { id, title: "New Slide", blocks: [] }]); setActiveIndex(slides.length); markDirty(); }} className="h-6 px-2 text-xs">
            <Plus className="w-3 h-3 mr-1" /> Slide
          </Button>
          <Button variant="outline" size="sm" disabled={slides.length === 1} onClick={() => { setSlides(slides.filter((_, i) => i !== activeIndex)); setActiveIndex(Math.max(0, activeIndex - 1)); markDirty(); }} className="h-6 px-2 text-xs">
            <Trash2 className="w-3 h-3 mr-1" />
          </Button>
          <Button variant="outline" size="sm" disabled={!unsaved} onClick={() => setUnsaved(false)} className="h-6 px-2 text-xs">
            <Save className="w-3 h-3 mr-1" /> Save
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex">
        <aside className="w-64 border-r border-border bg-[#111111] overflow-y-auto">
          <div className="p-2 space-y-1">
            {slides.map((s, i) => (
              <div
                key={s.id}
                onClick={() => { setActiveIndex(i); }}
                className={`flex items-center gap-2 px-2 py-2 rounded-sm cursor-pointer text-xs ${i === activeIndex ? "bg-orange-500/20 text-orange-500 border border-orange-500/30" : "hover:bg-secondary text-foreground/80"}`}
              >
                <div className="w-1 h-6 bg-orange-500 rounded-full" />
                <div className="truncate">{s.title || "Untitled"}</div>
              </div>
            ))}
          </div>
        </aside>
        <main className="flex-1 p-6 relative bg-[#0a0a0a] overflow-auto">
          {slide ? (
            <div className="w-[1024px] h-[576px] border border-border bg-[#111111] p-6 relative overflow-hidden">
              <h1 className="text-3xl font-bold mb-4 border-b border-border pb-2" onBlur={(e) => { setSlides(slides.map((s, i) => i === activeIndex ? { ...s, title: (e.target as HTMLElement).innerText } : s)); markDirty(); }} contentEditable>{slide.title}</h1>
              <div className="mt-4 space-y-4">
                {slide.blocks.map((b) => (
                  <div key={b.id} className="flex gap-2 p-2 rounded border border-border/50 bg-[#0a0a0a]/50">
                    <span className="w-6 text-xs text-muted-foreground shrink-0">{b.type}</span>
                    <div className="flex-1" onBlur={(e) => { setSlides(slides.map((s, i) => i === activeIndex ? { ...s, blocks: s.blocks.map((bb) => bb.id === b.id ? { ...bb, content: (e.target as HTMLElement).innerText } : bb) } : s)); markDirty(); }} contentEditable>{b.content}</div>
                    <Button variant="ghost" size="icon" onClick={() => { setSlides(slides.map((s, i) => i === activeIndex ? { ...s, blocks: s.blocks.filter((bb) => bb.id !== b.id) } : s)); markDirty(); }} className="h-6 w-6 p-0" title="Remove block"><Trash2 className="w-3 h-3" /></Button>
                  </div>
                ))}
                <div className="pt-4 flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => { const id = crypto.randomUUID(); setSlides(slides.map((s, i) => i === activeIndex ? { ...s, blocks: [...s.blocks, { id, type: "body", content: "", x: 0, y: 0, w: 1, h: 1 }] } : s)); markDirty(); }} className="h-7 px-3 text-xs"><FileText className="w-3 h-3 mr-1" /> Body</Button>
                  <Button variant="outline" size="sm" onClick={() => { const id = crypto.randomUUID(); setSlides(slides.map((s, i) => i === activeIndex ? { ...s, blocks: [...s.blocks, { id, type: "bullet", content: "", x: 0, y: 0, w: 1, h: 1 }] } : s)); markDirty(); }} className="h-7 px-3 text-xs">Bullet</Button>
                  <Button variant="outline" size="sm" onClick={() => { const id = crypto.randomUUID(); setSlides(slides.map((s, i) => i === activeIndex ? { ...s, blocks: [...s.blocks, { id, type: "image", content: "", x: 0, y: 0, w: 1, h: 1 }] } : s)); markDirty(); }} className="h-7 px-3 text-xs"><Image className="w-3 h-3 mr-1" /> Image</Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">No slide selected</div>
          )}
        </main>
      </div>
    </div>
  );
}
