<script lang="ts">
  import { Dialog } from 'bits-ui'
  import { BitsModalHost } from '../../src/bits-ui/index.js'
  import { ModalHost } from '../../src/index.js'
  import Page from './Page.svelte'

  const host = new URLSearchParams(location.search).get('host')
</script>

{#if host === 'bits'}
  <BitsModalHost>
    {#snippet frame({ title, body, contentProps })}
      <Dialog.Portal>
        <Dialog.Overlay class="overlay" />
        <Dialog.Content {...contentProps} class="panel content">
          <Dialog.Title>{title}</Dialog.Title>
          {@render body()}
        </Dialog.Content>
      </Dialog.Portal>
    {/snippet}
    <Page />
  </BitsModalHost>
{:else}
  <ModalHost dialogClass="panel"><Page /></ModalHost>
{/if}
