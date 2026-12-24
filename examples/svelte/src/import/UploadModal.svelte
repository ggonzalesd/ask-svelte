<script lang="ts">
  import type { AskProps } from 'ask-svelte'
  import { onMount } from 'svelte'
  import Modal from '../modals/Modal.svelte'
  import type { Change } from './import-flow.js'

  interface Props {
    save: (change: Change, signal: AbortSignal) => Promise<void>
  }

  let { input: changes, resolve, signal, save }: AskProps<readonly Change[], number, Props> = $props()
  let saved = $state(0)
  let error = $state<string>()

  /** Continues from the first change that is not saved yet. */
  async function upload(): Promise<void> {
    error = undefined
    try {
      for (const change of changes.slice(saved)) {
        await save(change, signal)
        saved++
      }
      resolve(saved)
    } catch (cause) {
      error = cause instanceof Error ? cause.message : String(cause)
    }
  }

  onMount(() => { void upload() })
</script>

<!-- Stopping settles the request, which aborts `signal` and the save in progress. -->
<Modal title="Importando" onclose={() => resolve(saved)}>
  <div class="modal-form">
    <progress value={saved} max={changes.length} aria-label="Progreso"></progress>
    <p role="status">{error ?? `${saved} de ${changes.length}`}</p>
    <div class="modal-actions">
      <button class="button secondary" onclick={() => resolve(saved)}>Detener</button>
      {#if error}<button class="button primary" onclick={upload}>Reintentar</button>{/if}
    </div>
  </div>
</Modal>
