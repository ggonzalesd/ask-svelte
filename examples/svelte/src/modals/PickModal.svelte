<script lang="ts" generics="Value extends string">
  import { untrack } from 'svelte'
  import type { AskProps } from 'ask-svelte'
  import Modal from './Modal.svelte'

  interface Props {
    title: string
    options: Readonly<Record<Value, string>>
  }

  let { input, resolve, cancel, title, options }: AskProps<Value | undefined, Value, Props> = $props()
  let selected = $state(untrack(() => input))

  function submit(event: SubmitEvent): void {
    event.preventDefault()
    if (selected) resolve(selected)
  }
</script>

<Modal {title} description="Tu borrador seguirá abierto al volver." onclose={cancel}>
  <form class="modal-form" onsubmit={submit}>
    <fieldset class="options" aria-label={title}>
      {#each Object.keys(options) as Value[] as value (value)}
        <label>
          <input type="radio" name="option" {value} bind:group={selected} />
          {options[value]}
        </label>
      {/each}
    </fieldset>
    <div class="modal-actions">
      <button type="button" class="button secondary" onclick={cancel}>Volver</button>
      <button type="submit" class="button primary" disabled={!selected}>Aplicar</button>
    </div>
  </form>
</Modal>
