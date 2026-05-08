import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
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
    setTodos((prev) => [...prev, { id: crypto.randomUUID(), text, done: false }])
    setInput("")
  }

  function toggleTodo(id: string) {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    )
  }

  return (
    <div className="flex min-h-svh items-start justify-center p-8">
      <div className="w-full max-w-md flex flex-col gap-4">
        <h1 className="text-2xl font-semibold">Todo</h1>

        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
            placeholder="Add a todo…"
            className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Button onClick={addTodo} size="2">
            Add
          </Button>
        </div>

        <ul className="flex flex-col gap-2">
          {todos.map((todo) => (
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
