import { getModals } from 'modal-as-promise'
import type { Task } from '../task.js'
import EditTaskModal from './EditTaskModal.svelte'

/** Call during component initialization. */
export function useModals() {
  const { ask } = getModals()

  return {
    editTask: (task: Task) => ask(EditTaskModal, { title: 'Editar tarea', props: { task } }),
  }
}
