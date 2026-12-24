<script lang="ts">
  import { Host } from 'ask-svelte'
  import { modals, panel, queue, toasts } from './stacks.js'
  import TaskBoard from './TaskBoard.svelte'
</script>

<TaskBoard />

<!-- Stacked: every item, one over another. -->
<Host stack={modals} />

<!-- Together: every item inside one container. -->
<Host stack={toasts}>
  {#snippet children(items, render)}
    <div class="toasts" role="status">
      {#each items as item (item.id)}{@render render(item)}{/each}
    </div>
  {/snippet}
</Host>

<!-- Queued: only the first; the next one appears when it settles. -->
<Host stack={queue}>
  {#snippet children([first], render)}
    {#if first}{#key first.id}{@render render(first)}{/key}{/if}
  {/snippet}
</Host>

<!-- One at a time: the last is visible and the others keep their state. -->
<Host stack={panel}>
  {#snippet children(items, render)}
    {#if items.length}
      <aside class="panel">
        {#each items as item (item.id)}
          <div hidden={item !== items.at(-1)}>{@render render(item)}</div>
        {/each}
      </aside>
    {/if}
  {/snippet}
</Host>
