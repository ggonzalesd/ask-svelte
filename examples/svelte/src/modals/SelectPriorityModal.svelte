<script lang="ts">
  import { untrack } from 'svelte'
  import type { ModalProps } from 'modal-as-promise'
  import { priorities, type Priority } from '../task.js'

  let { priority, modal }: ModalProps<{ priority: Priority }, Priority> = $props()
  const initial = untrack(() => priority)
  let selected = $state(initial)
  const options = Object.keys(priorities) as Priority[]

  function submit(event: SubmitEvent): void {
    event.preventDefault()
    modal.resolve(selected)
  }
</script>

<form class="modal-form" onsubmit={submit}>
  <fieldset class="priority-options" aria-label="Prioridad">
    {#each options as value (value)}
      <label>
        <input
          type="radio"
          name="priority"
          {value}
          bind:group={selected}
          data-modal-autofocus={value === initial ? '' : undefined}
        />
        <span class="priority" data-priority={value}>{priorities[value]}</span>
      </label>
    {/each}
  </fieldset>
  <div class="modal-actions">
    <button type="button" class="button secondary" onclick={modal.cancel}>Volver</button>
    <button type="submit" class="button primary">Aplicar prioridad</button>
  </div>
</form>
