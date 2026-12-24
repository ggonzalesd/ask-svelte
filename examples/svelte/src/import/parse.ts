import { priorities, type Priority, type TaskDraft } from '../task.js'

/** Reads one task per line: title, priority, assignee. */
export function parseTasks(text: string): TaskDraft[] {
  return text.split('\n').filter((line) => line.trim()).map((line) => {
    const [title = '', label = '', assignee = ''] = line.split(',').map((part) => part.trim())
    const priority = (Object.keys(priorities) as Priority[])
      .find((key) => priorities[key].toLowerCase() === label.toLowerCase())
    return { title, priority: priority ?? 'normal', assignee }
  })
}
