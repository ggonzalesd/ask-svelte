<script lang="ts">
  import type { AskProps } from 'ask-svelte'
  import { onMount } from 'svelte'
  import { fade } from 'svelte/transition'

  let { input, cancel }: AskProps<string> = $props()

  onMount(() => {
    const timer = setTimeout(cancel, 4000)
    return () => clearTimeout(timer)
  })
</script>

<div class="toast" transition:fade|global={{ duration: 150 }}>
  <p>{input}</p>
  <button class="button secondary" onclick={cancel}>Cerrar</button>
</div>
