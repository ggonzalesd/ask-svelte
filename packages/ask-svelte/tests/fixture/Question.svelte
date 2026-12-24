<script lang="ts">
  import { fade } from 'svelte/transition'
  import type { AskProps } from '../../src/index.js'

  let { input, resolve, cancel, duration = 0 }: AskProps<string, string, { duration?: number }> = $props()
</script>

<div id={input} class="question" out:fade|global={{ duration }}>
  <input />
  <button class="yes" onclick={() => resolve(input)}>Yes</button>
  <button class="no" onclick={cancel}>No</button>
</div>
