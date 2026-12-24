<script lang="ts">
  import Confirm from './Confirm.svelte'
  import EditTask from './EditTask.svelte'
  import { initialTasks, type Task } from '../tasks.js'

  let tasks = $state.raw(initialTasks)
  let status = $state('')
  let editing = $state.raw<Task>()
  let pending = $state.raw<readonly Task[]>([])
  let removed = 0

  function save(edited: Task) {
    tasks = tasks.map((task) => (task.id === edited.id ? edited : task))
    editing = undefined
  }

  function remove(list: readonly Task[]) {
    removed = 0
    pending = list
  }

  function answer(confirmed: boolean) {
    const [current, ...rest] = pending
    if (confirmed) {
      tasks = tasks.filter((task) => task !== current)
      removed++
    }
    pending = rest
    if (!rest.length) status = `Eliminadas: ${removed}`
  }
</script>

<ul>
  {#each tasks as task (task.id)}
    <li>
      {task.title} ({task.priority})
      <button onclick={() => (editing = task)}>Editar</button>
      <button onclick={() => remove([task])}>Eliminar</button>
    </li>
  {/each}
</ul>
<button onclick={() => remove(tasks)}>Eliminar varias</button>
<p role="status">{status}</p>

{#if editing}
  <EditTask task={editing} onsave={save} onclose={() => (editing = undefined)} />
{/if}

{#if pending[0]}
  {#key pending[0].id}
    <Confirm
      question={`¿Eliminar «${pending[0].title}»?`}
      onconfirm={() => answer(true)}
      onclose={() => answer(false)}
    />
  {/key}
{/if}
