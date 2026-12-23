<script lang="ts">
  import { Dialog } from 'bits-ui'
  import { dismiss, provideModals, type PresentedModal } from '../svelte/provide.js'
  import type { BitsModalContentProps, BitsModalHostProps } from './types.js'

  let { children, frame }: BitsModalHostProps = $props()
  const hostId = $props.id()
  let entries = $state.raw<readonly PresentedModal[]>([])
  // Includes closed modals until Bits UI finishes their exit animation.
  let rendered = $state.raw<readonly PresentedModal[]>([])

  provideModals((next) => {
    const closing = rendered.filter((entry) => !next.includes(entry) && findContent(entry))
    entries = next
    rendered = [...closing, ...next].sort((a, b) => a.id - b.id)
  })

  function findContent(entry: PresentedModal): HTMLElement | null {
    return document.querySelector(`[data-modal-content="${hostId}-${entry.id}"]`)
  }

  function contentProps(entry: PresentedModal): BitsModalContentProps {
    return {
      'data-modal-content': `${hostId}-${entry.id}`,
      onOpenAutoFocus(event) {
        const preferred = findContent(entry)?.querySelector<HTMLElement>('[data-modal-autofocus]')
        if (!preferred) return
        event.preventDefault()
        preferred.focus({ preventScroll: true })
      },
      onEscapeKeydown(event) {
        event.preventDefault()
        dismiss(entry, 'escape')
      },
      onInteractOutside(event) {
        event.preventDefault()
        dismiss(entry, 'backdrop')
      },
    }
  }
</script>

{@render children()}

{#each rendered as entry (entry.id)}
  {@const Body = entry.content.component}
  {@const { title, description } = entry.content.options}
  {#snippet body()}
    <svelte:boundary onerror={entry.fail}>
      <Body {...entry.content.props} />
    </svelte:boundary>
  {/snippet}
  <Dialog.Root
    open={entries.includes(entry)}
    onOpenChange={(open) => {
      if (!open) entry.cancel('user')
    }}
    onOpenChangeComplete={(open) => {
      if (!open) rendered = rendered.filter(({ id }) => id !== entry.id)
    }}
  >
    {@render frame({ title, description, body, cancel: () => entry.cancel('user'), contentProps: contentProps(entry) })}
  </Dialog.Root>
{/each}
