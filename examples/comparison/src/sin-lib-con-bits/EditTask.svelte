<script lang="ts">
  import { untrack } from 'svelte'
  import Modal from './Modal.svelte'
  import PickPriority from './PickPriority.svelte'
  import type { Priority, Task } from '../tasks.js'

  interface Props {
    task: Task
    onsave: (task: Task) => void
    onclose: () => void
  }

  let { task, onsave, onclose }: Props = $props()
  let title = $state(untrack(() => task.title))
  let priority = $state(untrack(() => task.priority))
  let picking = $state(false)

  function pick(picked: Priority) {
    priority = picked
    picking = false
  }
</script>

<Modal title="Editar tarea" {onclose}>
  <input aria-label="Título" bind:value={title} />
  <button onclick={() => (picking = true)}>Prioridad: {priority}</button>
  <button onclick={() => onsave({ ...task, title, priority })}>Guardar</button>
</Modal>

{#if picking}
  <PickPriority onpick={pick} onclose={() => (picking = false)} />
{/if}
