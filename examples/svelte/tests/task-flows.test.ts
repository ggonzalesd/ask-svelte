import { expect, mock, test } from 'bun:test'
import { initialTasks, type Task } from '../src/task.js'
import { editTask, removeTasks } from '../src/task-flows.js'

const [first, second, third] = initialTasks as [Task, Task, Task]

test('saves the edited task', async () => {
  const edited = { ...first, title: 'Nuevo título' }
  const save = mock(async (_task: Task) => {})

  await editTask(first, { askEdit: async () => ({ ok: true, output: edited }), save })
  expect(save).toHaveBeenCalledWith(edited)
})

test('saves nothing when editing is cancelled', async () => {
  const save = mock(async (_task: Task) => {})

  await editTask(first, { askEdit: async () => ({ ok: false, reason: 'cancelled' }), save })
  expect(save).not.toHaveBeenCalled()
})

test('asks about each task and removes only the confirmed ones', async () => {
  const askConfirm = mock(async (question: string) => !question.includes(second.title))
  const remove = mock(async (_task: Task) => {})

  expect(await removeTasks(initialTasks, { askConfirm, remove })).toBe(2)
  expect(askConfirm).toHaveBeenCalledTimes(3)
  expect(remove.mock.calls).toEqual([[first], [third]])
})

test('stops asking when a removal fails', async () => {
  const askConfirm = mock(async () => true)
  const remove = async () => { throw new Error('Sin conexión') }

  await expect(removeTasks(initialTasks, { askConfirm, remove })).rejects.toThrow('Sin conexión')
  expect(askConfirm).toHaveBeenCalledTimes(1)
})
