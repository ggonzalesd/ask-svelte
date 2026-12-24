<script lang="ts">
  import type { AskProps } from 'ask-svelte'
  import Modal from './Modal.svelte'
  import { priorities, type Priority } from '../tasks.js'

  let { resolve, cancel }: AskProps<void, Priority> = $props()
</script>

<Modal title="Elegir prioridad" onclose={cancel}>
  {#each priorities as priority (priority)}
    <button onclick={() => resolve(priority)}>{priority}</button>
  {/each}
</Modal>
