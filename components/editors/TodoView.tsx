"use client";

import * as React from "react";
import { useState, useCallback, useEffect } from "react";
import { List, CheckCircle2, Plus, Calendar, Save } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface TodoItem { id: string; title: string; description: string; priority: "Low" | "Medium" | "High"; due: string; folder: string; completed: boolean; }

export interface TodoViewProps {
  path: string;
  content: string;
  onWrite: (content: string) => void;
}

export function TodoView({ path, content, onWrite }: TodoViewProps) {
  const FILTER_OPTIONS: [string, string][] = [
    ["All", "All"],
    ["Pending", "Pending"],
    ["Completed", "Completed"],
  ];
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [filter, setFilter] = useState<"All" | "Pending" | "Completed">("All");
  const [unsaved, setUnsaved] = useState(false);

  useEffect(() => {
    try {
      const parsed = JSON.parse(content || "{}");
      if (Array.isArray(parsed.todos)) setTodos(parsed.todos);
      else if (Array.isArray(parsed)) setTodos(parsed);
      else setTodos([]);
    } catch { setTodos([]); }
  }, [content]);

  const serialize = useCallback(() => JSON.stringify({ todos }, null, 2), [todos]);

  useEffect(() => {
    if (unsaved) onWrite(serialize());
  }, [unsaved, serialize, onWrite]);

  const markDirty = useCallback(() => setUnsaved(true), []);

  const filtered = todos.filter((t) => filter === "All" ? true : filter === "Pending" ? !t.completed : t.completed);

  const addTodo = useCallback(() => {
    const id = crypto.randomUUID();
    const newTodo: TodoItem = { id, title: "", description: "", priority: "Low", due: "", folder: "", completed: false };
    setTodos([...todos, newTodo]);
    markDirty();
  }, [todos, markDirty]);

  const updateTodo = useCallback((id: string, patch: Partial<TodoItem>) => {
    setTodos(todos.map((t) => t.id === id ? { ...t, ...patch } : t));
    markDirty();
  }, [todos, markDirty]);

  const deleteTodo = useCallback((id: string) => {
    setTodos(todos.filter((t) => t.id !== id));
    markDirty();
  }, [todos, markDirty]);

  const toggleTodo = useCallback((id: string) => {
    setTodos(todos.map((t) => t.id === id ? { ...t, completed: !t.completed } : t));
    markDirty();
  }, [todos, markDirty]);

  return (
    <div className="h-full flex flex-col border border-border bg-[#0a0a0a]">
      <div className="h-10 border-b border-border flex items-center gap-2 px-2 shrink-0">
        <span className="text-xs font-mono text-muted-foreground">{path}</span>
        <div className="ml-auto flex gap-1">
          <Button variant="outline" size="sm" onClick={addTodo} className="h-6 px-2 text-xs">
            <Plus className="w-3 h-3 mr-1" /> Add
          </Button>
          <Button variant="outline" size="sm" disabled={!unsaved} onClick={() => setUnsaved(false)} className="h-6 px-2 text-xs">
            <Save className="w-3 h-3 mr-1" /> Save
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex">
        <div className="w-64 border-r border-border bg-[#111111] flex flex-col">
          <div className="p-3 space-y-1">
            {FILTER_OPTIONS.map(([label, value]) => (
              <button key={value} onClick={() => setFilter(value as any)} className={`w-full flex items-center gap-2 px-3 py-2 rounded-sm text-sm transition-colors ${filter === value ? "bg-orange-500/20 text-orange-500" : "hover:bg-secondary text-foreground/80"}`}>
                <List className="w-4 h-4 shrink-0" />
                {label}
              </button>
            ))}
          </div>
          <div className="p-3 border-t border-border text-xs text-muted-foreground">
            {todos.length} total &bull; {todos.filter((t) => t.completed).length} done
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filtered.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">No tasks</div>
          ) : (
            <div className="space-y-2">
              {filtered.map((t) => (
                <div key={t.id} className="flex items-start gap-3 p-3 rounded border border-border/50 bg-[#0a0a0a]/50 animate-in fade-in slide-in-from-left-2 duration-200">
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={() => toggleTodo(t.id)}
                    className="w-4 h-4 shrink-0 mt-0.5 accent-orange-500"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-medium truncate ${t.completed ? "line-through text-muted-foreground" : "text-foreground"}`} onBlur={(e) => { updateTodo(t.id, { title: (e.target as HTMLElement).innerText }); }} contentEditable>{t.title}</span>
                      <span className={`px-1.5 py-0.5 rounded text-xs border ${t.priority === "High" ? "border-orange-500 text-orange-500" : t.priority === "Medium" ? "border-yellow-500 text-yellow-500" : "border-green-500 text-green-500"}`}>{t.priority}</span>
                      {t.due && <span className="text-xs text-muted-foreground">{t.due}</span>}
                      <button onClick={() => deleteTodo(t.id)} className="text-xs text-muted-foreground hover:text-orange-500">Delete</button>
                    </div>
                    {t.description && (
                      <div className="text-xs text-muted-foreground/80 truncate max-w-[400px]" onBlur={(e) => { updateTodo(t.id, { description: (e.target as HTMLElement).innerText }); }} contentEditable>{t.description}</div>
                    )}
                    {t.folder && <div className="text-xs text-muted-foreground/60">#{t.folder}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
