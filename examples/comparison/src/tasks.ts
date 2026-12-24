export const priorities = ['baja', 'normal', 'alta'] as const
export type Priority = (typeof priorities)[number]

export interface Task {
  readonly id: number
  readonly title: string
  readonly priority: Priority
}

export const initialTasks: readonly Task[] = [
  { id: 1, title: 'Escribir la guía', priority: 'alta' },
  { id: 2, title: 'Revisar ejemplos', priority: 'normal' },
  { id: 3, title: 'Ordenar el tablero', priority: 'baja' },
]
