<script lang="ts">
  import { untrack } from 'svelte'
  import type { AskProps } from 'ask-svelte'
  import { priorities, type Priority } from '../task.js'
  import Modal from './Modal.svelte'

  let { input, resolve, cancel }: AskProps<Priority, Priority> = $props()
  let selected = $state(untrack(() => input))
  const options = Object.keys(priorities) as Priority[]

  function submit(event: SubmitEvent): void {
    event.preventDefault()
    resolve(selected)
  }
</script>

<Modal
  title="Elegir prioridad"
  description="Tu borrador seguirá abierto al volver."
  onclose={cancel}
>
  <form class="modal-form" onsubmit={submit}>
    <fieldset class="priority-options" aria-label="Prioridad">
      {#each options as value (value)}
        <label>
          <input
            type="radio"
            name="priority"
            {value}
            bind:group={selected}
          />
          <span class="priority" data-priority={value}>{priorities[value]}</span>
        </label>
      {/each}
    </fieldset>
    <div class="modal-actions">
      <button type="button" class="button secondary" onclick={cancel}>Volver</button>
      <button type="submit" class="button primary">Aplicar prioridad</button>
    </div>
  </form>
</Modal>
