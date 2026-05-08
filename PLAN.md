# Plan: In-Memory Todo App

A single-page todo app built with TanStack Start and React. All state is held in React `useState` — no database, no backend, no Electric sync.

---

## 1. App Description

A minimal todo app where users can add items via a text input and mark them done with a checkbox. State lives entirely in the browser — no persistence across reloads.

---

## 2. User Flows

1. User opens the app and sees an empty todo list (or whatever items were added this session).
2. User types text into the input field and presses Enter (or clicks "Add") to create a new todo item.
3. Each todo item shows a checkbox and its label text.
4. User clicks the checkbox to toggle the item between done (strikethrough) and not done.
5. Completed items are visually distinguished (muted, strikethrough text) but stay in the list.

---

## 3. Architecture Provisioning Commands

No commands needed — this app uses only packages already present in the scaffold (React, Radix UI Themes, Tailwind). No new installs, no migrations, no Electric sources.

---

## 4. Data Model

No Drizzle schema or Postgres tables. State is local to the component:

```ts
type Todo = {
  id: string       // crypto.randomUUID()
  text: string     // the todo label
  done: boolean    // completed state
}

// Held in React state:
const [todos, setTodos] = useState<Todo[]>([])
```

---

## 5. API Routes / Collections

None. No server routes, no Electric shapes, no TanStack DB collections.

---

## 6. UI Structure

### `src/routes/index.tsx`

Replace the scaffold placeholder with the Todo app. This is the only route that needs to change.

**Component tree:**
```
<TodoApp>                    // root component, owns useState<Todo[]>
  <header>                   // page title "Todo"
  <AddTodoForm>              // controlled input + submit handler
    <input type="text" />    // controlled, clears on submit
    <Button>Add</Button>     // Radix UI Button, triggers add
  <TodoList>                 // maps todos → <TodoItem>
    <TodoItem key={id}>      // one row per todo
      <Checkbox />           // Radix UI Checkbox, toggles done
      <label>                // todo text, strikethrough when done
```

**Behaviour notes:**
- Submit on Enter key or button click; do nothing if input is blank.
- `Checkbox` uses Radix UI's `<Checkbox.Root>` / `onCheckedChange` to call `toggleTodo(id)`.
- No delete button needed per prompt — just add + check.
- Route options: no `ssr: false` needed since this component uses only `useState` (no `useLiveQuery`).

**Styling (Tailwind + Radix Themes):**
- Centered card layout, max-w-md, padding.
- Done items: `line-through text-gray-400`.
- Input: full-width with rounded border; button sits beside it.

---

## 7. Implementation Phases

### Phase 1 — UI (only file to change)

**Task 1.1 — Replace `src/routes/index.tsx`**

Implement the full todo app in this single file:

```tsx
import { createFileRoute } from "@tanstack/react-router"
import { useState, useRef } from "react"
import { Button } from "@radix-ui/themes"
import * as Checkbox from "@radix-ui/react-checkbox"
import { CheckIcon } from "@radix-ui/react-icons"

type Todo = { id: string; text: string; done: boolean }

export const Route = createFileRoute("/")({ component: TodoApp })

function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [input, setInput] = useState("")

  function addTodo() {
    const text = input.trim()
    if (!text) return
    setTodos(prev => [...prev, { id: crypto.randomUUID(), text, done: false }])
    setInput("")
  }

  function toggleTodo(id: string) {
    setTodos(prev =>
      prev.map(t => (t.id === id ? { ...t, done: !t.done } : t))
    )
  }

  return (
    <div className="flex min-h-svh items-start justify-center p-8">
      <div className="w-full max-w-md flex flex-col gap-4">
        <h1 className="text-2xl font-semibold">Todo</h1>

        {/* Add form */}
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addTodo()}
            placeholder="Add a todo…"
            className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Button onClick={addTodo} size="2">Add</Button>
        </div>

        {/* Todo list */}
        <ul className="flex flex-col gap-2">
          {todos.map(todo => (
            <li key={todo.id} className="flex items-center gap-3">
              <Checkbox.Root
                checked={todo.done}
                onCheckedChange={() => toggleTodo(todo.id)}
                className="w-5 h-5 rounded border border-gray-400 flex items-center justify-center bg-white data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-500"
              >
                <Checkbox.Indicator>
                  <CheckIcon className="text-white" />
                </Checkbox.Indicator>
              </Checkbox.Root>
              <span className={todo.done ? "line-through text-gray-400" : ""}>
                {todo.text}
              </span>
            </li>
          ))}
        </ul>

        {todos.length === 0 && (
          <p className="text-sm text-gray-400">No todos yet. Add one above.</p>
        )}
      </div>
    </div>
  )
}
```

### Phase 2 — Build & Verify

**Task 2.1** — Run `pnpm build` and confirm it exits 0.
**Task 2.2** — Run `pnpm dev`, open `http://localhost:5174`, verify:
  - Input + Add button renders.
  - Typing and pressing Enter adds a todo to the list.
  - Clicking the checkbox toggles done/strikethrough state.
  - Empty input does not add a blank todo.

### Phase 3 — Tests

**Task 3.1** — Add a Vitest unit test in `tests/todo.test.ts` covering:
  - Add a todo → appears in list.
  - Toggle todo → `done` flips.
  - Empty string → not added.

### Phase 4 — README

**Task 4.1** — Update `README.md` with a one-paragraph description of the app and how to run it (`pnpm dev`).

---

## Notes for the Coder

- Do **not** add `ssr: false` to the index route — `useState` is SSR-safe.
- Do **not** import from `@tanstack/db`, Electric, or Drizzle — none of those are used.
- The `@radix-ui/react-checkbox` and `@radix-ui/react-icons` packages are already available via the scaffold's Radix UI dependency tree; check `package.json` first and add them with `pnpm add` only if missing.
