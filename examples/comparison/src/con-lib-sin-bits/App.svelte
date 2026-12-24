<script lang="ts">
  import { Host } from 'ask-svelte'
  import Confirm from './Confirm.svelte'
  import EditTask from './EditTask.svelte'
  import { modals } from './modals.js'
  import { initialTasks, type Task } from '../tasks.js'

  let tasks = $state.raw(initialTasks)
  let status = $state('')

  async function edit(task: Task) {
    const { ok, output } = await modals.ask({ component: EditTask, input: task })
    if (ok) tasks = tasks.map((item) => (item.id === output.id ? output : item))
  }

  async function remove(list: readonly Task[]) {
    let removed = 0
    for (const task of list) {
      const { ok } = await modals.ask({ component: Confirm, input: `¿Eliminar «${task.title}»?` })
      if (!ok) continue
      tasks = tasks.filter((item) => item !== task)
      removed++
    }
    status = `Eliminadas: ${removed}`
  }
</script>

<ul>
  {#each tasks as task (task.id)}
    <li>
      {task.title} ({task.priority})
      <button onclick={() => edit(task)}>Editar</button>
      <button onclick={() => remove([task])}>Eliminar</button>
    </li>
  {/each}
</ul>
<button onclick={() => remove(tasks)}>Eliminar varias</button>
<p role="status">{status}</p>

<Host stack={modals} />
