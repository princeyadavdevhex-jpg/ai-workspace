import { NextRequest, NextResponse } from "next/server";
import { commit, listFiles } from "@huggingface/hub";

const REPO_ID = process.env.HF_REPO_ID;
const TOKEN = process.env.HF_TOKEN;

const REPO = REPO_ID ? { type: "dataset" as const, name: REPO_ID } : null;

function creds() {
  return TOKEN ? { accessToken: TOKEN } : {};
}

export async function GET(req: NextRequest) {
  if (!REPO) {
    return NextResponse.json({ error: "HF_REPO_ID not configured" }, { status: 500 });
  }
  const { searchParams } = new URL(req.url);
  const action = searchParams.get("action") || "list";
  const path = searchParams.get("path") || "";

  try {
    if (action === "list") {
      const entries: any[] = [];
      for await (const entry of listFiles({ repo: REPO, recursive: true, path, ...creds() })) {
        entries.push({
          path: entry.path,
          name: entry.path.split("/").pop() ?? entry.path,
          type: entry.type === "directory" ? "folder" : "file",
          size: entry.size,
        });
      }
      return NextResponse.json({ files: entries });
    }
    if (action === "read") {
      const url = `https://huggingface.co/datasets/${REPO_ID}/resolve/main/${encodeURIComponent(path)}`;
      const res = await fetch(url, { headers: TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}, cache: "no-store" });
      if (!res.ok) return NextResponse.json({ error: "Not found" }, { status: res.status });
      const text = await res.text();
      return new NextResponse(text, { headers: { "Content-Type": "text/plain" } });
    }
    if (action === "media") {
      const url = `https://huggingface.co/datasets/${REPO_ID}/resolve/main/${encodeURIComponent(path)}`;
      return NextResponse.json({ url });
    }
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Request failed" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!REPO) {
    return NextResponse.json({ error: "HF_REPO_ID not configured" }, { status: 500 });
  }
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { operations, message } = body;
  if (!Array.isArray(operations)) {
    return NextResponse.json({ error: "operations array required" }, { status: 400 });
  }

  try {
    const hfOps = operations.map((op: any) => {
      if (op.operation === "addOrUpdate") {
        const content = op.isBase64
          ? new Uint8Array(Buffer.from(op.content, "base64"))
          : new TextEncoder().encode(op.content ?? "");
        return { operation: "addOrUpdate" as const, path: op.path, content: new Blob([content]) };
      }
      if (op.operation === "delete") {
        return { operation: "delete" as const, path: op.path };
      }
      return null;
    }).filter(Boolean);

    await commit({
      title: message || "Sync workspace edits",
      repo: REPO,
      operations: hfOps as any,
      ...creds(),
    });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Commit failed" }, { status: 500 });
  }
}
