"use client";

import * as React from "react";
import { useState } from "react";
import { Save, Mail, Palette, Settings as SettingsIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { loadSettings, saveSettings, DEFAULT_SETTINGS, AiSettings } from "@/lib/ai";

export interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PRESETS: Record<string, string> = {
  "OpenAI": "https://api.openai.com/v1",
  "Groq": "https://api.groq.com/openai/v1",
  "OpenRouter": "https://openrouter.ai/api/v1",
  "NVIDIA NIM": "https://integrate.api.nvidia.com/v1",
  "Gemini (OpenAI)": "https://generativelanguage.googleapis.com/v1beta/openai/",
  "Mistral": "https://api.mistral.ai/v1",
};

const ACCENT_COLORS: [string, string][] = [
  ["#FF4500", "orange"],
  ["#22C55E", "green"],
  ["#3B82F6", "blue"],
  ["#A855F7", "purple"],
];

export function SettingsModal({ open, onOpenChange }: SettingsModalProps) {
  const [settings, setSettings] = useState<AiSettings>(loadSettings());
  const [tab, setTab] = useState<"ai" | "storage" | "appearance">("ai");

  const handleSave = () => {
    saveSettings(settings);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-2xl bg-[#0a0a0a] border border-border">
        <DialogHeader className="flex flex-row items-center justify-between pb-2">
          <DialogTitle>Settings</DialogTitle>
          <DialogClose onClick={() => onOpenChange(false)} />
        </DialogHeader>
        <div className="flex h-full">
          <div className="hidden md:flex w-64 flex-col border-r border-border bg-[#111111]">
            <Tabs value={tab} onValueChange={(v: string) => setTab(v as any)} className="bg-transparent p-0 border-none">
              <TabsList className="flex-col gap-0 bg-transparent border-none p-0">
                <TabsTrigger value="ai" className="text-left px-4 py-3 text-xs border-none bg-transparent hover:bg-secondary data-[state=active]:bg-orange-500/20 data-[state=active]:text-orange-500">
                  <SettingsIcon className="w-4 h-4 mr-2" /> AI Provider
                </TabsTrigger>
                <TabsTrigger value="storage" className="text-left px-4 py-3 text-xs border-none bg-transparent hover:bg-secondary data-[state=active]:bg-orange-500/20 data-[state=active]:text-orange-500">
                  <Mail className="w-4 h-4 mr-2" /> Storage & Sync
                </TabsTrigger>
                <TabsTrigger value="appearance" className="text-left px-4 py-3 text-xs border-none bg-transparent hover:bg-secondary data-[state=active]:bg-orange-500/20 data-[state=active]:text-orange-500">
                  <Palette className="w-4 h-4 mr-2" /> Appearance
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            {tab === "ai" && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">Configure your BYOK LLM provider. Keys are stored in localStorage only.</p>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Provider preset</label>
                  <select
                    value={Object.entries(PRESETS).find(([, v]) => v === settings.baseUrl)?.[0] || "Custom"}
                    onChange={(e) => {
                      const preset = PRESETS[e.target.value];
                      if (preset) setSettings((s) => ({ ...s, baseUrl: preset }));
                    }}
                    className="w-full h-8 rounded-sm border border-input bg-[#111111] px-2 text-xs text-foreground outline-none focus:ring-1 focus:ring-orange-500"
                  >
                    <option value="Custom">Custom</option>
                    {Object.entries(PRESETS).map(([label, url]) => (
                      <option key={label} value={label}>{label}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Base URL</label>
                  <Input value={settings.baseUrl} onChange={(e) => setSettings((s) => ({ ...s, baseUrl: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">API Key</label>
                  <Input type="password" value={settings.apiKey} onChange={(e) => setSettings((s) => ({ ...s, apiKey: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Model ID</label>
                  <Input value={settings.modelId} onChange={(e) => setSettings((s) => ({ ...s, modelId: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Temperature</label>
                  <Input type="number" value={String(settings.temperature)} onChange={(e) => setSettings((s) => ({ ...s, temperature: parseFloat(e.target.value) || 0.7 }))} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">System Prompt</label>
                  <textarea value={settings.systemPrompt} onChange={(e) => setSettings((s) => ({ ...s, systemPrompt: e.target.value }))} className="w-full h-24 rounded-sm border border-input bg-[#111111] px-2 py-1 text-xs text-foreground outline-none focus:ring-1 focus:ring-orange-500" />
                </div>
                <Button onClick={handleSave}>Save AI Settings</Button>
              </div>
            )}
            {tab === "storage" && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">Hugging Face Dataset storage (server-side).</p>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">HF Repo ID</label>
                  <Input disabled placeholder="Set HF_REPO_ID in .env.local" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Auto-sync</label>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" className="accent-orange-500" />
                    <span className="text-xs">Auto-sync every 30s</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">Force Pull</Button>
                  <Button variant="outline" size="sm">Force Push</Button>
                </div>
                <Button variant="outline" size="sm">Test Connection</Button>
              </div>
            )}
            {tab === "appearance" && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">Client-side UI preferences.</p>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Accent color</label>
                  <div className="flex gap-2">
                    {ACCENT_COLORS.map(([color, label]) => (
                      <button key={label} className="w-8 h-8 rounded-full border border-border" style={{ backgroundColor: color }}></button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Editor font size</label>
                  <Input type="number" value="14" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground flex items-center gap-2">
                    <input type="checkbox" className="accent-orange-500" />
                    Compact mode
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>
        <Separator className="my-3" />
        <div className="flex justify-end gap-2 px-4 pb-3">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave}>Save All</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
