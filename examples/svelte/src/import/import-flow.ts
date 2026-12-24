import type { AskResult } from 'ask-svelte'
import type { Task, TaskDraft } from '../task.js'

export interface Conflict {
  readonly draft: TaskDraft
  readonly existing: Task
}

export interface ConflictChoice {
  readonly action: 'replace' | 'keep-both' | 'skip'
  readonly forAll: boolean
}

/** Replaces the task with that id, or adds a new one. */
export interface Change {
  readonly draft: TaskDraft
  readonly replaces?: number
}

export interface ImportDeps {
  readonly askDrafts: () => Promise<AskResult<readonly TaskDraft[]>>
  readonly askConflict: (conflict: Conflict) => Promise<AskResult<ConflictChoice>>
  /** Returns how many changes were saved, which is fewer than all if stopped. */
  readonly askUpload: (changes: readonly Change[]) => Promise<AskResult<number>>
}

/** Returns how many tasks were imported, or nothing if the import was cancelled. */
export async function importTasks(
  tasks: readonly Task[],
  deps: ImportDeps,
): Promise<number | undefined> {
  const drafts = await deps.askDrafts()
  if (!drafts.ok) return

  const changes: Change[] = []
  let choice: ConflictChoice | undefined

  for (const draft of drafts.output) {
    const existing = tasks.find(({ title }) => title === draft.title)
    if (!existing) {
      changes.push({ draft })
      continue
    }

    if (!choice?.forAll) {
      const answer = await deps.askConflict({ draft, existing })
      if (!answer.ok) return
      choice = answer.output
    }
    if (choice.action === 'replace') changes.push({ draft, replaces: existing.id })
    if (choice.action === 'keep-both') changes.push({ draft })
  }

  if (!changes.length) return 0
  const upload = await deps.askUpload(changes)
  return upload.ok ? upload.output : undefined
}
