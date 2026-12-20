"use client";

import * as React from "react";
import { useState, useEffect, useCallback } from "react";
import { HyperFormula } from "hyperformula";
import * as XLSX from "xlsx";
import { LayoutGrid, Plus, Save, Upload } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

export interface SheetEditorProps {
  path: string;
  content: string;
  onWrite: (content: string) => void;
  files: any[];
}

const CONFIG: any = { licenseKey: "gpl-v3" };

export function SheetEditor({ path, content, onWrite }: SheetEditorProps) {
  const [hf, setHf] = useState<HyperFormula | null>(null);
  const [sheetNames, setSheetNames] = useState<string[]>(["Sheet1"]);
  const [activeSheetIndex, setActiveSheetIndex] = useState(0);
  const [dirty, setDirty] = useState(false);

  const MAX_ROWS = 60;
  const MAX_COLS = 12;

  useEffect(() => {
    let data: any[][] = [[]];
    let names: string[] = ["Sheet1"];
    try {
      const parsed = JSON.parse(content || "{}");
      if (parsed.sheets && Array.isArray(parsed.sheets)) {
        names = parsed.sheets.map((s: any) => String(s.name || "Sheet"));
        data = parsed.sheets.map((s: any) => Array.isArray(s.data) ? s.data : [[]]);
      } else if (Array.isArray(parsed)) {
        data = parsed;
      }
    } catch {}
    const hf = HyperFormula.buildFromSheets(
      Object.fromEntries(names.map((n, i) => [n, data[i] || [[]]])),
      CONFIG
    );
    setHf(hf);
    setSheetNames(names);
    setActiveSheetIndex(0);
    setDirty(false);
  }, [content]);

  const cellValue = useCallback((row: number, col: number): string => {
    if (!hf) return "";
    try {
      const v = hf.getCellValue({ sheet: activeSheetIndex, col, row });
      if (v === null || v === undefined) return "";
      return String(v);
    } catch { return ""; }
  }, [hf, activeSheetIndex]);

  const setCell = useCallback((row: number, col: number, value: string) => {
    if (!hf) return;
    try {
      const existing = cellValue(row, col);
      if (existing === value) return;
      hf.setCellContents({ sheet: activeSheetIndex, col, row }, value);
      setDirty(true);
    } catch {}
  }, [hf, activeSheetIndex, cellValue]);

  const serialize = useCallback((): string => {
    if (!hf) return "{}";
    const sheets = sheetNames.map((name) => {
      const data: any[][] = [];
      for (let r = 0; r < MAX_ROWS; r++) {
        const row: any[] = [];
        let hasVal = false;
        for (let c = 0; c < MAX_COLS; c++) {
          const v = cellValue(r, c);
          row[c] = v;
          if (v !== "") hasVal = true;
        }
        if (hasVal) data.push(row);
      }
      return { name, data };
    });
    return JSON.stringify({ sheets }, null, 2);
  }, [hf, sheetNames, cellValue, MAX_ROWS, MAX_COLS]);

  useEffect(() => {
    if (dirty) {
      onWrite(serialize());
      setDirty(false);
    }
  }, [dirty, serialize, onWrite]);

  const importXlsx = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const bytes = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(bytes, { type: "array" });
        const first = workbook.SheetNames[0];
        const ws = workbook.Sheets[first];
        const json = XLSX.utils.sheet_to_json(ws, { header: 1 }) as any[][];
        const rebuilt: Record<string, any[][]> = { [sheetNames[activeSheetIndex] || "Sheet1"]: json };
        const hf2 = HyperFormula.buildFromSheets(rebuilt, CONFIG);
        setHf(hf2);
        setDirty(true);
      } catch {}
    };
    reader.readAsArrayBuffer(file);
  }, [sheetNames, activeSheetIndex]);

  if (!hf) return <div className="h-full flex items-center justify-center text-muted-foreground">Loading spreadsheet...</div>;

  return (
    <div className="h-full flex flex-col border border-border bg-[#0a0a0a]">
      <div className="h-10 border-b border-border flex items-center gap-2 px-2 shrink-0">
        <span className="text-xs font-mono text-muted-foreground">{path}</span>
        <div className="ml-auto flex gap-1">
          <select value={String(activeSheetIndex)} onChange={(e) => setActiveSheetIndex(Number(e.target.value))} className="h-7 rounded-sm border border-input bg-[#111111] px-2 text-xs text-foreground outline-none focus:ring-1 focus:ring-orange-500">
            {sheetNames.map((_, i) => <option key={i} value={String(i)}>{sheetNames[i] || `Sheet${i + 1}`}</option>)}
          </select>
          <Button variant="ghost" size="icon" onClick={() => { const n = window.prompt("Sheet name:"); if (n) { hf.addSheet(n); setSheetNames([...sheetNames, n]); setDirty(true); } }} className="h-6 w-6 p-0" title="Add sheet"><Plus className="w-3 h-3" /></Button>
          <Button variant="outline" size="sm" onClick={() => { const f = document.createElement("input"); f.type = "file"; f.accept = ".xlsx,.csv"; f.onchange = (ev: any) => { if (ev.target.files[0]) importXlsx(ev.target.files[0]); }; f.click(); }} className="h-6 px-2 text-xs">
            <Upload className="w-3 h-3 mr-1" /> Import
          </Button>
          <Button variant="outline" size="sm" disabled={!dirty} onClick={() => setDirty(true)} className="h-6 px-2 text-xs">
            <Save className="w-3 h-3 mr-1" /> Save
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-1">
        <table className="border-collapse text-sm w-min min-w-full">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 border border-border bg-[#111111] w-10 text-center px-1 py-1 text-xs text-muted-foreground">#</th>
              {[...Array(MAX_COLS).keys()].map((c) => (
                <th key={c} className="sticky top-0 z-10 border border-border bg-[#111111] w-24 text-center px-1 py-1 text-xs text-muted-foreground uppercase tracking-tighter">{String.fromCharCode(65 + c)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...Array(MAX_ROWS).keys()].map((r) => (
              <tr key={r} className="border-b border-border/50">
                <td className="sticky left-0 z-10 border border-border bg-[#111111] w-10 text-center px-1 py-1 text-xs text-muted-foreground">{r + 1}</td>
                {[...Array(MAX_COLS).keys()].map((c) => (
                  <td key={c} className="border border-border/50 w-24 h-10 px-1 py-1 text-xs" onClick={() => { const v = window.prompt("Cell value:", cellValue(r, c)); if (v !== null) setCell(r, c, v); }}>
                    <div className="text-xs truncate">{cellValue(r, c)}</div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
