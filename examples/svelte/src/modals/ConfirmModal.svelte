<script lang="ts">
  import type { AskProps } from 'ask-svelte'
  import Modal from './Modal.svelte'

  let { input: question, resolve, cancel, confirm = 'Sí' }: AskProps<string, void, { confirm?: string }> = $props()
</script>

<Modal title={question} onclose={cancel}>
  <div class="modal-actions">
    <button class="button secondary" onclick={cancel}>No</button>
    <button class="button primary" onclick={() => resolve()}>{confirm}</button>
  </div>
</Modal>
