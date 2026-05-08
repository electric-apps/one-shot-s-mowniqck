import { describe, it, expect } from "vitest"

type Todo = { id: string; text: string; done: boolean }

function addTodo(todos: Todo[], text: string): Todo[] {
  const trimmed = text.trim()
  if (!trimmed) return todos
  return [...todos, { id: crypto.randomUUID(), text: trimmed, done: false }]
}

function toggleTodo(todos: Todo[], id: string): Todo[] {
  return todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
}

describe("todo logic", () => {
  it("adds a todo to the list", () => {
    const result = addTodo([], "Buy milk")
    expect(result).toHaveLength(1)
    expect(result[0].text).toBe("Buy milk")
    expect(result[0].done).toBe(false)
  })

  it("toggles a todo done state", () => {
    const initial = addTodo([], "Buy milk")
    const toggled = toggleTodo(initial, initial[0].id)
    expect(toggled[0].done).toBe(true)
    const toggledBack = toggleTodo(toggled, toggled[0].id)
    expect(toggledBack[0].done).toBe(false)
  })

  it("does not add a todo for empty or whitespace input", () => {
    expect(addTodo([], "")).toHaveLength(0)
    expect(addTodo([], "   ")).toHaveLength(0)
  })
})
