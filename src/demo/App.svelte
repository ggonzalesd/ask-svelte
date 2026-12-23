<script lang="ts">
  import { Dialog } from 'bits-ui'
  import { BitsModalHost } from '../lib/bits-ui/index.js'
  import { ModalHost } from '../lib/index.js'
  import TaskBoard from './TaskBoard.svelte'

  const host = new URLSearchParams(location.search).get('host') === 'bits' ? 'bits' : 'native'
</script>

<nav class="hosts" aria-label="Host del modal">
  <a href="?host=native" aria-current={host === 'native' ? 'page' : undefined}>&lt;dialog&gt; nativo</a>
  <a href="?host=bits" aria-current={host === 'bits' ? 'page' : undefined}>Bits UI</a>
</nav>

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
    <TaskBoard />
  </BitsModalHost>
{:else}
  <ModalHost dialogClass="demo-panel demo-dialog">
    {#snippet frame({ title, description, body, titleProps, descriptionProps })}
      <h2 {...titleProps}>{title}</h2>
      {#if description}<p {...descriptionProps}>{description}</p>{/if}
      {@render body()}
    {/snippet}
    <TaskBoard />
  </ModalHost>
{/if}
