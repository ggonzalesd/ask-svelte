<script lang="ts">
  import { Select } from 'bits-ui'
  import { untrack } from 'svelte'
  import { getModals, type ModalProps } from 'modal-as-promise'
  import SelectPriorityModal from './SelectPriorityModal.svelte'
  import { assignees, priorities, type Task } from '../task.js'

  let { task, modal }: ModalProps<{ task: Task }, Task> = $props()
  const { ask } = getModals()
  let title = $state(untrack(() => task.title))
  let priority = $state(untrack(() => task.priority))
  let assignee = $state(untrack(() => task.assignee))

  async function selectPriority(): Promise<void> {
    const result = await ask(SelectPriorityModal, {
      title: 'Elegir prioridad',
      description: 'Tu borrador seguirá abierto al volver.',
      props: { priority },
    })
    if (result.ok) priority = result.value
  }

  function submit(event: SubmitEvent): void {
    event.preventDefault()
    const trimmed = title.trim()
    if (trimmed) modal.resolve({ ...task, title: trimmed, priority, assignee })
  }
</script>

<form class="modal-form" onsubmit={submit}>
  <label class="field">
    <span>Título</span>
    <input bind:value={title} data-modal-autofocus required />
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
      <!-- A native <dialog> makes everything outside it inert, so the list stays inside. -->
      <Select.Portal disabled>
        <Select.Content class="select-list" strategy="fixed" sideOffset={4}>
          {#each assignees as name (name)}
            <Select.Item class="select-item" value={name} label={name}>{name}</Select.Item>
          {/each}
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  </div>

  <div class="modal-actions">
    <button type="button" class="button secondary" onclick={modal.cancel}>Cancelar</button>
    <button type="submit" class="button primary" disabled={!title.trim()}>Guardar tarea</button>
  </div>
</form>
