"use client";

import { useEffect, useMemo, useState, type KeyboardEventHandler } from "react";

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
    <div className="flex min-h-screen w-full items-stretch justify-center bg-zinc-50 px-3 py-4 font-sans text-zinc-900 dark:bg-black dark:text-zinc-50">
      <main className="flex w-full max-w-md flex-col px-4 pb-5 pt-4">
        {/* 顶部栏 */}
        <header className="mb-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">My Todos</h1>
            <p className="text-xs text-zinc-500">
              {remainingCount > 0
                ? `还有 ${remainingCount} 个任务未完成`
                : "全部完成啦 🎉"}
            </p>
          </div>
          <span className="rounded-full bg-zinc-100 px-3 py-1 text-[10px] font-medium uppercase tracking-wide text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            Today
          </span>
        </header>

        {/* 输入区域 */}
        <section className="mb-4 flex items-center gap-2 rounded-2xl bg-zinc-100 px-3 py-2.5 text-sm ring-1 ring-transparent focus-within:bg-zinc-50 focus-within:ring-zinc-300 dark:bg-zinc-800 dark:focus-within:bg-zinc-900">
          <button
            type="button"
            onClick={handleAdd}
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-zinc-900 text-lg font-semibold text-zinc-50 shadow-sm active:scale-95 dark:bg-zinc-50 dark:text-zinc-900"
            aria-label="添加任务"
          >
            +
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入今天要做的事..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
          />
        </section>

        {/* 筛选和统计 */}
        <section className="mb-3 flex items-center justify-between text-[11px]">
          <div className="inline-flex rounded-full bg-zinc-100 p-1 text-[11px] dark:bg-zinc-800">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`rounded-full px-3 py-1 font-medium transition ${
                filter === "all"
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-50"
                  : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              全部
            </button>
            <button
              type="button"
              onClick={() => setFilter("active")}
              className={`rounded-full px-3 py-1 font-medium transition ${
                filter === "active"
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-50"
                  : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              未完成
            </button>
            <button
              type="button"
              onClick={() => setFilter("completed")}
              className={`rounded-full px-3 py-1 font-medium transition ${
                filter === "completed"
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-50"
                  : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              已完成
            </button>
          </div>
          {todos.length > 0 && (
            <button
              type="button"
              onClick={handleClearCompleted}
              className="text-[11px] text-zinc-400 underline-offset-2 hover:text-zinc-700 hover:underline dark:text-zinc-500 dark:hover:text-zinc-200"
            >
              清除已完成
            </button>
          )}
        </section>

        {/* 列表 */}
        <section className="flex-1 overflow-y-auto pt-1">
          {filteredTodos.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center text-center text-xs text-zinc-400">
              <div className="mb-2 h-14 w-14 rounded-full border border-dashed border-zinc-300/80 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900/60" />
              <p className="max-w-[200px] leading-relaxed">
                还没有任务，试着添加一条今天最重要的事情吧。
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-2 pb-2">
              {filteredTodos.map((todo) => (
                <li
                  key={todo.id}
                  className="group flex items-center gap-3 rounded-2xl bg-zinc-100 px-3 py-2.5 text-sm transition hover:bg-zinc-200/80 dark:bg-zinc-800 dark:hover:bg-zinc-700"
                >
                  <button
                    type="button"
                    onClick={() => handleToggle(todo.id)}
                    className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border text-[11px] transition ${
                      todo.done
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-zinc-400 text-transparent dark:border-zinc-500"
                    }`}
                    aria-label={todo.done ? "标记为未完成" : "标记为已完成"}
                  >
                    ✓
                  </button>
                  <div className="flex-1">
                    <p
                      className={`break-words text-[13px] leading-snug ${
                        todo.done
                          ? "text-zinc-400 line-through dark:text-zinc-500"
                          : "text-zinc-900 dark:text-zinc-50"
                      }`}
                    >
                      {todo.title}
                    </p>
                    <p className="mt-1 text-[10px] text-zinc-400 dark:text-zinc-500">
                      {new Date(todo.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(todo.id)}
                    className="ml-1 hidden flex-shrink-0 text-xs text-zinc-400 hover:text-red-500 group-hover:inline dark:text-zinc-500"
                    aria-label="删除任务"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

