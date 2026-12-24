<script lang="ts">
  import type { AskProps } from 'ask-svelte'

  let { input, resolve }: AskProps<string> = $props()
</script>

<div class="notice" role="alert">
  <p>{input}</p>
  <button class="button primary" onclick={() => resolve()}>Entendido</button>
</div>
