<script lang="ts">
  import { Host } from '../../src/index.js'
  import Page from './Page.svelte'
  import { modals, panel, queue } from './stacks.js'

  let mounted = $state(true)
</script>

<Page />
<button id="unmount" onclick={() => { mounted = false }}>Unmount</button>

{#if mounted}<Host stack={modals} />{/if}

<Host stack={queue}>
  {#snippet children([first], render)}
    <div id="queue">{#if first}{#key first.id}{@render render(first)}{/key}{/if}</div>
  {/snippet}
</Host>

<Host stack={panel}>
  {#snippet children(items, render)}
    <aside id="panel">
      {#each items as item (item.id)}
        <div hidden={item !== items.at(-1)}>{@render render(item)}</div>
      {/each}
    </aside>
  {/snippet}
</Host>
