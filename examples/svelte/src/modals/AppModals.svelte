<script lang="ts">
  import { Dialog } from 'bits-ui'
  import { ModalHost } from 'modal-as-promise'
  import { BitsModalHost } from 'modal-as-promise/bits-ui'
  import type { Snippet } from 'svelte'

  // An app would pick one host. The example renders both to compare them.
  let { host, children }: { host: 'native' | 'bits'; children: Snippet } = $props()
</script>

{#if host === 'bits'}
  <BitsModalHost>
    {#snippet frame({ title, description, body, contentProps })}
      <Dialog.Portal>
        <Dialog.Overlay class="demo-overlay" />
        <Dialog.Content {...contentProps} class="demo-panel demo-content">
          <Dialog.Title level={2}>{title}</Dialog.Title>
          {#if description}<Dialog.Description>{description}</Dialog.Description>{/if}
          {@render body()}
        </Dialog.Content>
      </Dialog.Portal>
    {/snippet}
    {@render children()}
  </BitsModalHost>
{:else}
  <ModalHost dialogClass="demo-panel demo-dialog">
    {#snippet frame({ title, description, body, titleProps, descriptionProps })}
      <h2 {...titleProps}>{title}</h2>
      {#if description}<p {...descriptionProps}>{description}</p>{/if}
      {@render body()}
    {/snippet}
    {@render children()}
  </ModalHost>
{/if}
