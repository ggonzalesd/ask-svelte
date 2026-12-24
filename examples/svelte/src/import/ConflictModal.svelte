<script lang="ts">
  import type { AskProps } from 'ask-svelte'
  import Modal from '../modals/Modal.svelte'
  import type { Conflict, ConflictChoice } from './import-flow.js'

  let { input: conflict, resolve, cancel }: AskProps<Conflict, ConflictChoice> = $props()
  let forAll = $state(false)

  const choose = (action: ConflictChoice['action']) => () => resolve({ action, forAll })
</script>

<Modal
  title={`Ya existe «${conflict.draft.title}»`}
  description={`La actual es de ${conflict.existing.assignee}; la nueva, de ${conflict.draft.assignee}.`}
  onclose={cancel}
>
  <label class="check"><input type="checkbox" bind:checked={forAll} /> Hacer lo mismo con las demás</label>
  <div class="modal-actions">
    <button class="button secondary" onclick={choose('skip')}>Omitir</button>
    <button class="button secondary" onclick={choose('keep-both')}>Conservar ambas</button>
    <button class="button primary" onclick={choose('replace')}>Reemplazar</button>
  </div>
</Modal>
