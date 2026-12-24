<script lang="ts">
  import Modal from './Modal.svelte'
  import { priorities, type Priority } from '../tasks.js'

  let { onpick, onclose }: { onpick: (priority: Priority) => void; onclose: () => void } = $props()
</script>

<Modal title="Elegir prioridad" {onclose}>
  {#each priorities as priority (priority)}
    <button onclick={() => onpick(priority)}>{priority}</button>
  {/each}
</Modal>
