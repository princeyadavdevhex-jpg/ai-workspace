"use client";

import * as React from "react";
import { useState, useCallback, useEffect, useRef } from "react";
import { Send, Toolbox as Tool, MessageSquare, X, ChevronLeft, Copy } from "lucide-react";
import { Input } from "@/components/ui/button";
import { Button } from "@/components/ui/button";
import { loadSettings, saveSettings, DEFAULT_SETTINGS } from "@/lib/ai";

export interface RightDrawerProps {
  open: boolean;
  settings: any;
}

export function RightDrawer({ open, settings }: RightDrawerProps) {
  if (!open) return null;

  const [messages, setMessages] = useState<{ role: string; content: string; tool_calls?: any }[]>([
    { role: "system", content: "You are a helpful AI assistant with full workspace access." },
    { role: "assistant", content: "Hi! I'm your AI workspace assistant. I can read, write, and manage files, spreadsheets, slides, and to-dos. What would you like to work on?" },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = useCallback(async () => {
    if (!input.trim() || sending) return;
    const userMsg = input;
    setInput("");
    setSending(true);
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(settings?.apiKey ? { "x-llm-api-key": settings.apiKey } : {}),
          ...(settings?.baseUrl ? { "x-llm-base-url": settings.baseUrl } : {}),
          ...(settings?.modelId ? { "x-llm-model-id": settings.modelId } : {}),
        },
        body: JSON.stringify({ messages: [...messages, { role: "user", content: userMsg }] }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply || "(no response)" }]);
    } catch (err: any) {
      setMessages((prev) => [...prev, { role: "assistant", content: `Error: ${err.message}` }]);
    } finally {
      setSending(false);
    }
  }, [input, sending, messages]);

  return (
    <div className="h-full flex flex-col border-l border-border bg-[#0a0a0a]">
      <div className="h-11 border-b border-border flex items-center justify-between px-3 shrink-0">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-orange-500" />
          <span className="text-sm font-mono font-bold">AI Chat</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => {}} className="h-7 w-7" title="Close">
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.map((m, i) => {
          if (m.role === "system") return null;
          const isUser = m.role === "user";
          return (
            <div key={i} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] p-3 rounded-lg text-sm ${isUser ? "bg-orange-500/20 text-orange-300 ml-auto rounded-tr-none" : "bg-secondary text-foreground rounded-tl-none"}`}>
                {m.content}
              </div>
            </div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      <div className="border-t border-border p-3 bg-[#0a0a0a]/50">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Ask the AI about your workspace..."
            className="flex-1 h-9"
            disabled={sending}
          />
          <Button disabled={sending || !input.trim()} onClick={send} className="h-9 px-4">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
