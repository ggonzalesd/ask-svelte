export const priorities = {
  low: 'Baja',
  normal: 'Normal',
  high: 'Alta',
} as const

export const assignees = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elena'] as const

export type Priority = keyof typeof priorities

export interface TaskDraft {
  readonly title: string
  readonly priority: Priority
  readonly assignee: string
}

export interface Task extends TaskDraft {
  readonly id: number
}

export const initialTasks: readonly Task[] = [
  { id: 1, title: 'Preparar la guía de inicio', priority: 'high', assignee: 'Ana' },
  { id: 2, title: 'Revisar los ejemplos', priority: 'normal', assignee: 'Bruno' },
  { id: 3, title: 'Ordenar el tablero', priority: 'low', assignee: 'Carla' },
]
