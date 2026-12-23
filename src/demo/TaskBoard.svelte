<script lang="ts">
  import { getModals, type ModalResult } from '../lib/index.js'
  import EditTaskModal from './EditTaskModal.svelte'
  import { initialTasks, priorities, type Task } from './task.js'

  const { ask } = getModals()
  let tasks = $state([...initialTasks])
  let result = $state<ModalResult<Task>>()
  let error = $state<string>()

  async function edit(task: Task): Promise<void> {
    error = undefined
    try {
      result = await ask(EditTaskModal, { title: 'Editar tarea', props: { task } })
      if (result.ok) {
        const edited = result.value
        tasks = tasks.map((item) => item.id === edited.id ? edited : item)
      }
    } catch (cause) {
      error = cause instanceof Error ? cause.message : String(cause)
    }
  }
</script>

<main class="page">
  <header class="hero">
    <p class="library-name">modal-as-promise <span>Svelte 5</span></p>
    <h1>Un modal que puedes esperar.</h1>
    <p>Abre un editor, cambia la prioridad y vuelve al borrador con todo lo que ya escribiste.</p>
  </header>

  <div class="workspace">
    <section class="board" aria-labelledby="board-title">
      <h2 id="board-title">Tareas</h2>
      <ul class="tasks">
        {#each tasks as task (task.id)}
          <li class="task">
            <div>
              <p class="task-title">{task.title}</p>
              <span class="priority" data-priority={task.priority}>{priorities[task.priority]}</span>
              <span class="assignee">{task.assignee}</span>
            </div>
            <button class="button secondary" onclick={() => edit(task)} aria-label={`Editar ${task.title}`}>
              Editar
            </button>
          </li>
        {/each}
      </ul>
    </section>

    <section class="inspector" aria-labelledby="inspector-title">
      <h2 id="inspector-title">Resultado de <code>ask()</code></h2>
      <pre class="example"><code><span>const</span> result = <span>await</span> ask(
  EditTaskModal,
  {'{ title: "Editar tarea", props: { task } },'}
)</code></pre>
      <div class="output" aria-live="polite">
        {#if error}
          <p>{error}</p>
        {:else if result}
          <pre>{JSON.stringify(result, null, 2)}</pre>
        {:else}
          <p>Abre una tarea para ver su resultado.</p>
        {/if}
      </div>
    </section>
  </div>
</main>
