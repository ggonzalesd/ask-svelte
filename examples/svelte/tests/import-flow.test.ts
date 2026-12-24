import type { AskResult } from 'ask-svelte'
import { expect, mock, test } from 'bun:test'
import {
  importTasks, type Change, type Conflict, type ConflictChoice,
} from '../src/import/import-flow.js'
import { initialTasks, type Task, type TaskDraft } from '../src/task.js'

const [first, second] = initialTasks as [Task, Task, Task]
const added: TaskDraft = { title: 'Nueva', priority: 'low', assignee: 'Elena' }
const sameAs = ({ title }: Task): TaskDraft => ({ ...added, title })
const ok = <Output>(output: Output): AskResult<Output> => ({ ok: true, output })
const cancelled = { ok: false, reason: 'cancelled' } as const

function setup(drafts: AskResult<readonly TaskDraft[]>, ...choices: AskResult<ConflictChoice>[]) {
  return {
    askDrafts: async () => drafts,
    askConflict: mock(async (_conflict: Conflict) => choices.shift()!),
    askUpload: mock(async (changes: readonly Change[]): Promise<AskResult<number>> => ok(changes.length)),
  }
}

test('asks about each conflict and uploads what was decided', async () => {
  const deps = setup(
    ok([added, sameAs(first), sameAs(second)]),
    ok({ action: 'replace', forAll: false }),
    ok({ action: 'skip', forAll: false }),
  )
  expect(await importTasks(initialTasks, deps)).toBe(2)
  expect(deps.askConflict).toHaveBeenCalledTimes(2)
  expect(deps.askUpload).toHaveBeenCalledWith([
    { draft: added },
    { draft: sameAs(first), replaces: first.id },
  ])
})

test('asks once when the choice is for all', async () => {
  const deps = setup(ok([sameAs(first), sameAs(second)]), ok({ action: 'keep-both', forAll: true }))
  expect(await importTasks(initialTasks, deps)).toBe(2)
  expect(deps.askConflict).toHaveBeenCalledTimes(1)
  expect(deps.askUpload).toHaveBeenCalledWith([{ draft: sameAs(first) }, { draft: sameAs(second) }])
})

test('uploads nothing when a step is cancelled or every task is skipped', async () => {
  const early = setup(cancelled)
  expect(await importTasks(initialTasks, early)).toBeUndefined()

  const midway = setup(ok([added, sameAs(first)]), cancelled)
  expect(await importTasks(initialTasks, midway)).toBeUndefined()

  const skipped = setup(ok([sameAs(first)]), ok({ action: 'skip', forAll: false }))
  expect(await importTasks(initialTasks, skipped)).toBe(0)

  for (const deps of [early, midway, skipped]) expect(deps.askUpload).not.toHaveBeenCalled()
})
