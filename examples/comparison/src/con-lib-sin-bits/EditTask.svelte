<script lang="ts">
  import type { AskProps } from 'ask-svelte'
  import { untrack } from 'svelte'
  import Modal from './Modal.svelte'
  import { modals } from './modals.js'
  import PickPriority from './PickPriority.svelte'
  import type { Task } from '../tasks.js'

  let { input: task, resolve, cancel }: AskProps<Task, Task> = $props()
  let title = $state(untrack(() => task.title))
  let priority = $state(untrack(() => task.priority))

  async function pick() {
    const { ok, output } = await modals.ask({ component: PickPriority })
    if (ok) priority = output
  }
</script>

<Modal title="Editar tarea" onclose={cancel}>
  <input aria-label="Título" bind:value={title} />
  <button onclick={pick}>Prioridad: {priority}</button>
  <button onclick={() => resolve({ ...task, title, priority })}>Guardar</button>
</Modal>
