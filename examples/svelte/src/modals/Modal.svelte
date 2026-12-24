<script lang="ts">
  import { Dialog } from 'bits-ui'
  import type { Snippet } from 'svelte'

  interface Props {
    title: string
    description?: string
    size?: 'normal' | 'wide'
    onclose: () => void
    children: Snippet
  }

  let { title, description, size = 'normal', onclose, children }: Props = $props()
</script>

<!-- Stays open until its request settles, so `onclose` can ask before closing. -->
<Dialog.Root bind:open={() => true, (open) => { if (!open) onclose() }}>
  <Dialog.Portal>
    <Dialog.Overlay class="modal-overlay" />
    <Dialog.Content class={`modal ${size}`}>
      <Dialog.Title level={2}>{title}</Dialog.Title>
      {#if description}<Dialog.Description>{description}</Dialog.Description>{/if}
      {@render children()}
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
