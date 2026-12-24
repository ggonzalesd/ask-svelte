<script lang="ts">
  import type { AskResult } from 'ask-svelte'
  import { askConfirm, askEdit } from './dialogs.js'
  import Notice from './queue/Notice.svelte'
  import Details from './panel/Details.svelte'
  import { panel, queue, toasts } from './stacks.js'
  import { editTask, removeTasks } from './task-flows.js'
  import Toast from './toasts/Toast.svelte'
  import { initialTasks, priorities, type Task } from './task.js'

  let tasks = $state([...initialTasks])
  let result = $state<AskResult<Task>>()
  let error = $state<string>()

  function showNotices(): void {
    for (const input of ['Primer aviso', 'Segundo aviso', 'Tercer aviso']) {
      void queue.ask({ component: Notice, input })
    }
  }

  async function edit(task: Task): Promise<void> {
    error = undefined
    try {
      result = await editTask(task, { askEdit, save })
    } catch (cause) {
      error = cause instanceof Error ? cause.message : String(cause)
    }
  }

  async function save(edited: Task): Promise<void> {
    tasks = tasks.map((task) => task.id === edited.id ? edited : task)
    showToast(`Guardada: ${edited.title}`)
  }

  async function removeAll(): Promise<void> {
    const removed = await removeTasks(tasks, { askConfirm, remove })
    showToast(`Eliminadas: ${removed}`)
  }

  async function remove(removed: Task): Promise<void> {
    tasks = tasks.filter((task) => task.id !== removed.id)
  }

  function showToast(input: string): void {
    void toasts.ask({ component: Toast, input })
  }
</script>

<main class="page">
  <header class="hero">
    <p class="library-name">ask-svelte <span>Svelte 5</span></p>
    <h1>Componentes que puedes esperar.</h1>
    <p>Modales, toasts, colas y paneles con el mismo ask(). Solo cambia el contenedor.</p>
  </header>

  <div class="toolbar">
    <button class="button secondary" onclick={showNotices}>Encolar 3 avisos</button>
    <button class="button secondary" onclick={() => panel.ask({ component: Details, input: 1 })}>Abrir panel</button>
    <button class="button secondary" onclick={() => showToast('Hola')}>Mostrar toast</button>
    <button class="button secondary" onclick={removeAll}>Eliminar varias</button>
  </div>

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
      <pre class="example"><code><span>const</span> result = <span>await</span> modals.ask({'{'}
  component: EditTaskModal,
  input: task,
  props: {'{ size: "wide" }'},
{'}'})</code></pre>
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
