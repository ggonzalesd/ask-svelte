<script lang="ts">
  import { Select } from 'bits-ui'
  import { untrack } from 'svelte'
  import type { AskProps } from 'ask-svelte'
  import Modal from './Modal.svelte'
  import PickModal from './PickModal.svelte'
  import { assignees, priorities, type Priority, type Task } from '../task.js'
  import { modals } from '../stacks.js'

  let { input: task, resolve, cancel, signal, size }: AskProps<Task, Task, { size?: 'normal' | 'wide' }> = $props()
  let title = $state(untrack(() => task.title))
  let priority = $state(untrack(() => task.priority))
  let assignee = $state(untrack(() => task.assignee))

  async function selectPriority(): Promise<void> {
    const result = await modals.ask({
      component: PickModal<Priority>,
      input: priority,
      props: { title: 'Elegir prioridad', options: priorities },
      signal,
    })
    if (result.ok) priority = result.output
  }

  function submit(event: SubmitEvent): void {
    event.preventDefault()
    const trimmed = title.trim()
    if (trimmed) resolve({ ...task, title: trimmed, priority, assignee })
  }
</script>

<Modal title="Editar tarea" {size} onclose={cancel}>
  <form class="modal-form" onsubmit={submit}>
    <label class="field">
      <span>Título</span>
      <input bind:value={title} required />
    </label>

    <div class="field">
      <span>Prioridad</span>
      <button type="button" class="button secondary" onclick={selectPriority}>
        Cambiar prioridad <span class="priority" data-priority={priority}>{priorities[priority]}</span>
      </button>
    </div>

    <div class="field">
      <span>Responsable</span>
      <Select.Root type="single" bind:value={assignee}>
        <Select.Trigger class="button secondary" aria-label="Responsable">{assignee}</Select.Trigger>
        <Select.Portal>
          <Select.Content class="select-list" sideOffset={4}>
            {#each assignees as name (name)}
              <Select.Item class="select-item" value={name} label={name}>{name}</Select.Item>
            {/each}
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </div>

    <div class="modal-actions">
      <button type="button" class="button secondary" onclick={cancel}>Cancelar</button>
      <button type="submit" class="button primary" disabled={!title.trim()}>Guardar tarea</button>
    </div>
  </form>
</Modal>
