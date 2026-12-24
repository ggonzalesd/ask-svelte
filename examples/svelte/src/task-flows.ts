import type { AskResult } from 'ask-svelte'
import type { Task } from './task.js'

export interface EditTaskDeps {
  readonly askEdit: (task: Task) => Promise<AskResult<Task>>
  readonly save: (task: Task) => Promise<void>
}

export async function editTask(task: Task, deps: EditTaskDeps): Promise<AskResult<Task>> {
  const result = await deps.askEdit(task)
  if (result.ok) await deps.save(result.output)
  return result
}

export interface RemoveTasksDeps {
  readonly askConfirm: (question: string) => Promise<boolean>
  readonly remove: (task: Task) => Promise<void>
}

/** Asks about each task in turn and returns how many were removed. */
export async function removeTasks(tasks: readonly Task[], deps: RemoveTasksDeps): Promise<number> {
  let removed = 0
  for (const task of tasks) {
    if (!(await deps.askConfirm(`¿Eliminar «${task.title}»?`))) continue
    await deps.remove(task)
    removed++
  }
  return removed
}
