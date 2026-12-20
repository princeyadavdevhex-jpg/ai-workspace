import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

type Tool = {
  name: string;
  description: string;
  parameters: any;
};

const TOOLS: Tool[] = [
  {
    name: "list_workspace_files",
    description: "List all folders and files in the workspace.",
    parameters: { type: "object", properties: { folder: { type: "string", description: "Optional folder path" } } },
  },
  {
    name: "read_file",
    description: "Read any file content from the workspace.",
    parameters: { type: "object", properties: { path: { type: "string" } }, required: ["path"] },
  },
  {
    name: "search_workspace",
    description: "Search filenames and cached content across folders.",
    parameters: { type: "object", properties: { query: { type: "string" } }, required: ["query"] },
  },
  {
    name: "write_file",
    description: "Create or update any file and commit to Hugging Face.",
    parameters: { type: "object", properties: { path: { type: "string" }, content: { type: "string" } }, required: ["path", "content"] },
  },
  {
    name: "create_folder",
    description: "Create a folder (uses .gitkeep placeholder).",
    parameters: { type: "object", properties: { path: { type: "string" } }, required: ["path"] },
  },
  {
    name: "delete_file",
    description: "Delete a file from the workspace.",
    parameters: { type: "object", properties: { path: { type: "string" } }, required: ["path"] },
  },
  {
    name: "manage_todos",
    description: "List, add, update, or complete tasks in todos.json.",
    parameters: {
      type: "object",
      properties: {
        action: { type: "string", enum: ["list", "add", "update", "complete"] },
        payload: { type: "object" },
      },
      required: ["action", "payload"],
    },
  },
];

function getSettings(req: NextRequest) {
  const baseUrl = req.headers.get("x-llm-base-url") || process.env.LLM_BASE_URL || "https://api.openai.com/v1";
  const apiKey = req.headers.get("x-llm-api-key") || process.env.LLM_API_KEY || "";
  const modelId = req.headers.get("x-llm-model-id") || process.env.LLM_MODEL_ID || "gpt-4o-mini";
  return { baseUrl, apiKey, modelId };
}

async function callLLM({ baseUrl, apiKey, modelId, messages, tools, temperature }: any) {
  const res = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    },
    body: JSON.stringify({
      model: modelId,
      messages,
      tools: tools ? tools.map((t: Tool) => ({ type: "function", function: t })) : undefined,
      tool_choice: tools ? "required" : "auto",
      temperature: temperature ?? 0.7,
    }),
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`LLM error ${res.status}: ${txt}`);
  }
  return res.json();
}

export async function POST(req: NextRequest) {
  const { baseUrl, apiKey, modelId } = getSettings(req);
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { messages } = body;

  try {
    let currentMessages = messages;
    let toolCallsRemaining = 6;

    while (toolCallsRemaining > 0) {
      const completion = await callLLM({
        baseUrl, apiKey, modelId,
        messages: currentMessages,
        tools: TOOLS,
        temperature: 0.7,
      });
      const choice = completion.choices?.[0];
      const msg = choice.message;
      currentMessages = [...currentMessages, msg];

      if (!msg.tool_calls || msg.tool_calls.length === 0) {
        return NextResponse.json({ reply: msg.content, messages: currentMessages });
      }

      const toolResults: any[] = [];
      for (const tc of msg.tool_calls) {
        const name = tc.function.name;
        const args = typeof tc.function.arguments === "string" ? JSON.parse(tc.function.arguments) : tc.function.arguments;
        let result: any;
        try {
          result = await executeTool(name, args);
        } catch (err: any) {
          result = { error: err.message || "Tool error" };
        }
        toolResults.push({ role: "tool", tool_call_id: tc.id, content: JSON.stringify(result) });
      }
      currentMessages = [...currentMessages, ...toolResults];
      toolCallsRemaining--;
    }

    const final = await callLLM({ baseUrl, apiKey, modelId, messages: currentMessages, tools: undefined, temperature: 0.7 });
    return NextResponse.json({ reply: final.choices?.[0]?.message?.content, messages: currentMessages });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "AI request failed" }, { status: 500 });
  }
}

async function executeTool(name: string, args: any): Promise<any> {
  switch (name) {
    case "list_workspace_files": {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/api/hf-storage?action=list&folder=${encodeURIComponent(args.folder || "")}`, { cache: "no-store" });
      return res.json();
    }
    case "read_file": {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/api/hf-storage?action=read&path=${encodeURIComponent(args.path)}`, { cache: "no-store" });
      return res.ok ? { content: await res.text() } : { error: "Not found" };
    }
    case "search_workspace": {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/api/hf-storage?action=list`, { cache: "no-store" });
      const { files } = await res.json();
      const q = args.query.toLowerCase();
      return { results: files.filter((f: any) => f.path.toLowerCase().includes(q) || f.name.toLowerCase().includes(q)) };
    }
    case "write_file": {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/api/hf-storage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operations: [{ operation: "addOrUpdate", path: args.path, content: args.content }], message: `AI: write ${args.path}` }),
      });
      return res.ok ? { ok: true } : { error: "Write failed" };
    }
    case "create_folder": {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/api/hf-storage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operations: [{ operation: "addOrUpdate", path: `${args.path}.gitkeep`, content: "" }], message: `AI: create folder ${args.path}` }),
      });
      return res.ok ? { ok: true } : { error: "Create folder failed" };
    }
    case "delete_file": {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/api/hf-storage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operations: [{ operation: "delete", path: args.path }], message: `AI: delete ${args.path}` }),
      });
      return res.ok ? { ok: true } : { error: "Delete failed" };
    }
    case "manage_todos": {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/api/hf-storage?action=read&path=todos.json`, { cache: "no-store" });
      let todos: any[] = [];
      if (res.ok) {
        try { todos = JSON.parse(await res.text()).todos || []; } catch {}
      }
      if (args.action === "list") return { todos };
      if (args.action === "add") {
        const todo = { id: crypto.randomUUID(), ...args.payload };
        todos.push(todo);
      }
      if (args.action === "update") {
        todos = todos.map((t) => t.id === args.payload.id ? { ...t, ...args.payload.patch } : t);
      }
      if (args.action === "complete") {
        todos = todos.map((t) => t.id === args.payload.id ? { ...t, completed: true } : t);
      }
      const wres = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/api/hf-storage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operations: [{ operation: "addOrUpdate", path: "todos.json", content: JSON.stringify({ todos }, null, 2) }], message: "AI: manage todos" }),
      });
      return wres.ok ? { ok: true, todos } : { error: "Todo update failed" };
    }
    default:
      return { error: `Unknown tool ${name}` };
  }
}
