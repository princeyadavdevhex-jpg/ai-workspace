export interface AiSettings {
  baseUrl: string;
  apiKey: string;
  modelId: string;
  temperature: number;
  systemPrompt: string;
}

export const DEFAULT_SETTINGS: AiSettings = {
  baseUrl: "https://api.openai.com/v1",
  apiKey: "",
  modelId: "gpt-4o-mini",
  temperature: 0.7,
  systemPrompt: "You are an AI assistant with full access to the user's workspace. Help them manage files, spreadsheets, slides, and to-dos.",
};

export function loadSettings(): AiSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem("ai-settings");
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {}
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: Partial<AiSettings>): void {
  if (typeof window === "undefined") return;
  const current = loadSettings();
  localStorage.setItem("ai-settings", JSON.stringify({ ...current, ...settings }));
}
