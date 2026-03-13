"use client";

import { useEffect, useMemo, useState, type KeyboardEventHandler } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ScrollArea } from "@/components/ui/scroll-area";

type FilterType = "all" | "active" | "completed";

type Todo = {
  id: string;
  title: string;
  done: boolean;
  createdAt: number;
};

const STORAGE_KEY = "next-todolist-items";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");

  // 初始化：仅在客户端读取 localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Todo[];
        setTodos(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  // 同步到 localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {
      // ignore
    }
  }, [todos]);

  const remainingCount = useMemo(
    () => todos.filter((t) => !t.done).length,
    [todos]
  );

  const filteredTodos = useMemo(() => {
    switch (filter) {
      case "active":
        return todos.filter((t) => !t.done);
      case "completed":
        return todos.filter((t) => t.done);
      default:
        return todos;
    }
  }, [filter, todos]);

  const handleAdd = () => {
    const title = input.trim();
    if (!title) return;
    const newTodo: Todo = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      title,
      done: false,
      createdAt: Date.now(),
    };
    setTodos((prev) => [newTodo, ...prev]);
    setInput("");
  };

  const handleToggle = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const handleDelete = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const handleClearCompleted = () => {
    setTodos((prev) => prev.filter((t) => !t.done));
  };

  const handleKeyDown: KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAdd();
    }
  };

  return (
    <div className="flex min-h-screen w-full items-stretch justify-center bg-background px-3 py-4">
      <main className="flex w-full max-w-md flex-col px-1 pb-5 pt-4">
        {/* 顶部栏 */}
        <header className="mb-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">My Todos</h1>
            <p className="text-xs text-muted-foreground">
              {remainingCount > 0
                ? `还有 ${remainingCount} 个任务未完成`
                : "全部完成啦 🎉"}
            </p>
          </div>
          <Badge
            variant="secondary"
            className="rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-wide"
          >
            Today
          </Badge>
        </header>

        {/* 输入区域 */}
        <section className="mb-4 flex items-center gap-2 rounded-2xl bg-muted px-3 py-2.5 text-sm ring-1 ring-transparent focus-within:ring-ring/40">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入今天要做的事..."
            className="border-0 bg-transparent text-sm shadow-none focus-visible:ring-0"
          />
          <Button
            type="button"
            size="icon"
            onClick={handleAdd}
            aria-label="添加任务"
            className="shrink-0"
          >
            +
          </Button>
        </section>

        {/* 筛选和统计 */}
        <section className="mb-3 flex items-center justify-between text-[11px]">
          <ToggleGroup
            type="single"
            value={filter}
            onValueChange={(val) => {
              if (!val) return;
              setFilter(val as FilterType);
            }}
            className="inline-flex h-8 rounded-full bg-muted px-1"
          >
            <ToggleGroupItem
              value="all"
              aria-label="全部"
              className="rounded-full px-3 text-[11px]"
            >
              全部
            </ToggleGroupItem>
            <ToggleGroupItem
              value="active"
              aria-label="未完成"
              className="rounded-full px-3 text-[11px]"
            >
              未完成
            </ToggleGroupItem>
            <ToggleGroupItem
              value="completed"
              aria-label="已完成"
              className="rounded-full px-3 text-[11px]"
            >
              已完成
            </ToggleGroupItem>
          </ToggleGroup>

          {todos.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClearCompleted}
              className="h-7 px-2 text-[11px] text-muted-foreground"
            >
              清除已完成
            </Button>
          )}
        </section>

        {/* 列表 */}
        <section className="flex-1 pt-1">
          <ScrollArea className="h-full pr-1">
            {filteredTodos.length === 0 ? (
              <div className="mt-6 flex flex-col items-center justify-center text-center text-xs text-muted-foreground">
                <div className="mb-2 h-14 w-14 rounded-full border border-dashed border-muted-foreground/40 bg-muted" />
                <p className="max-w-[220px] leading-relaxed">
                  还没有任务，试着添加一条今天最重要的事情吧。
                </p>
              </div>
            ) : (
              <ul className="flex flex-col gap-2 pb-2">
                {filteredTodos.map((todo) => (
                  <li
                    key={todo.id}
                    className="group flex items-center gap-3 rounded-2xl bg-card px-3 py-2.5 text-sm shadow-sm ring-1 ring-border/60"
                  >
                    <Button
                      type="button"
                      variant={todo.done ? "default" : "outline"}
                      size="icon"
                      onClick={() => handleToggle(todo.id)}
                      aria-label={
                        todo.done ? "标记为未完成" : "标记为已完成"
                      }
                      className={`h-6 w-6 rounded-full border ${
                        todo.done
                          ? "bg-emerald-500 hover:bg-emerald-500/90 text-white"
                          : "border-muted-foreground/40"
                      }`}
                    >
                      <span className="text-[11px]">
                        {todo.done ? "✓" : ""}
                      </span>
                    </Button>

                    <div className="flex-1">
                      <p
                        className={`break-words text-[13px] leading-snug ${
                          todo.done
                            ? "text-muted-foreground line-through"
                            : "text-foreground"
                        }`}
                      >
                        {todo.title}
                      </p>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {new Date(todo.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(todo.id)}
                      aria-label="删除任务"
                      className="ml-1 hidden h-6 w-6 shrink-0 text-xs text-muted-foreground hover:text-destructive group-hover:inline-flex"
                    >
                      ✕
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </ScrollArea>
        </section>
      </main>
    </div>
  );
}

