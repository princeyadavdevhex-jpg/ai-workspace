"use client";

import * as React from "react";

export interface MediaViewerProps {
  path: string;
  content: string;
}

export function MediaViewer({ path, content }: MediaViewerProps) {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";

  return (
    <div className="h-full flex flex-col items-center justify-center p-4 bg-[#0a0a0a]">
      <div className="text-xs font-mono text-muted-foreground mb-2">{path}</div>
      {ext === "png" || ext === "jpg" || ext === "jpeg" || ext === "webp" || ext === "svg" ? (
        <img src={content} alt={path} className="max-w-full max-h-[80vh] rounded border border-border" />
      ) : ext === "pdf" ? (
        <iframe src={content} className="w-full h-[80vh] rounded border border-border" />
      ) : ext === "mp3" || ext === "wav" ? (
        <audio controls className="w-full max-w-md" src={content} />
      ) : ext === "mp4" || ext === "webm" ? (
        <video controls className="w-full max-w-[80vw] max-h-[70vh] rounded border border-border" src={content} />
      ) : (
        <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
          <p>Preview not available for this file type.</p>
        </div>
      )}
    </div>
  );
}
