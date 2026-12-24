<script lang="ts">
  import type { AskProps } from 'ask-svelte'
  import { panel } from '../stacks.js'
  import Self from './Details.svelte'

  let { input: step, cancel }: AskProps<number> = $props()
  let note = $state('')
</script>

<h2>Paso {step}</h2>
<div class="modal-form">
  <label class="field">
    <span>Nota</span>
    <input bind:value={note} />
  </label>
  <div class="modal-actions">
    <button class="button secondary" onclick={cancel}>{step === 1 ? 'Cerrar' : 'Volver'}</button>
    <button class="button primary" onclick={() => panel.ask({ component: Self, input: step + 1 })}>Siguiente</button>
  </div>
</div>
