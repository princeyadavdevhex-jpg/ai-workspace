const BASE_URL = process.env.NEXT_PUBLIC_HF_BASE_URL || "https://huggingface.co";

export const hfStorage = {
  async list(): Promise<any[]> {
    const res = await fetch(`/api/hf-storage?action=list`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return data.files || [];
  },

  async read(path: string): Promise<string | null> {
    const res = await fetch(`/api/hf-storage?action=read&path=${encodeURIComponent(path)}`, { cache: "no-store" });
    if (!res.ok) return null;
    return res.text();
  },

  async media(path: string): Promise<string> {
    const res = await fetch(`/api/hf-storage?action=media&path=${encodeURIComponent(path)}`, { cache: "no-store" });
    if (!res.ok) return "";
    const data = await res.json();
    return data.url || "";
  },

  async batch({ operations, message }: { operations: any[]; message: string }): Promise<void> {
    const res = await fetch(`/api/hf-storage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ operations, message }),
    });
    if (!res.ok) throw new Error("batch commit failed");
  },
};
