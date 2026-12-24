<script lang="ts">
  import type { AskProps } from 'ask-svelte'
  import Modal from './Modal.svelte'

  let { input: question, resolve, cancel }: AskProps<string> = $props()
</script>

<Modal title={question} onclose={cancel}>
  <button onclick={cancel}>No</button>
  <button onclick={() => resolve()}>Sí, eliminar</button>
</Modal>
