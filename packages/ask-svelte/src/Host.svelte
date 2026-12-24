<script lang="ts">
  import { onDestroy } from 'svelte'
  import type { HostProps, StackEntry } from './types.js'

  let { stack, children }: HostProps = $props()

  // Nothing could settle the open requests once their host is gone.
  onDestroy(() => stack.abort())
</script>

{#snippet render(item: { id: number })}
  {@const { component: Item, props, fail } = item as StackEntry}
  <svelte:boundary onerror={fail}>
    <Item {...props} />
  </svelte:boundary>
{/snippet}

{#if children}
  {@render children($stack, render)}
{:else}
  {#each $stack as item (item.id)}
    {@render render(item)}
  {/each}
{/if}
