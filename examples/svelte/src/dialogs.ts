import ConfirmModal from './modals/ConfirmModal.svelte'
import EditTaskModal from './modals/EditTaskModal.svelte'
import { modals } from './stacks.js'
import type { Task } from './task.js'

export const askEdit = (task: Task) =>
  modals.ask({ component: EditTaskModal, input: task, props: { size: 'wide' } })

export const askConfirm = async (question: string) =>
  (await modals.ask({ component: ConfirmModal, input: question })).ok
