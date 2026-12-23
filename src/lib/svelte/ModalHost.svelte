<script lang="ts">
  import { untrack } from 'svelte'
  import { on } from 'svelte/events'
  import { createDialogPresentation, exitAnimations } from './presentation.js'
  import { dismiss, provideModals, type PresentedModal } from './provide.js'
  import type { ModalHostProps } from './types.js'

  let { children, frame, dialogClass }: ModalHostProps = $props()
  const hostId = $props.id()
  let entries = $state.raw<readonly PresentedModal[]>([])
  // Keeps the last modal mounted while the dialog's exit transition runs.
  let rendered = $state.raw<readonly PresentedModal[]>([])
  let dialog = $state<HTMLDialogElement>()
  const visible = $derived(rendered.at(-1))
  const presentation = createDialogPresentation()

  provideModals((next) => {
    entries = next
    if (next.length) rendered = next
  })

  $effect(() => {
    if (!dialog) return
    const current = entries
    presentation.sync(dialog, current)
    if (current.length || !untrack(() => rendered.length)) return

    void exitAnimations(dialog).then(() => {
      if (entries === current) rendered = []
    })
  })

  function handleEscape(event: Event): void {
    if (event.target !== dialog) return
    event.preventDefault()
    dismiss(entries.at(-1), 'escape')
  }

  function attachBackdrop(element: HTMLDialogElement): () => void {
    let startedOnBackdrop = false

    // Padding also targets the dialog, so compare coordinates with its box.
    function isBackdrop(event: MouseEvent): boolean {
      if (event.target !== element) return false
      const box = element.getBoundingClientRect()
      return event.clientX < box.left || event.clientX > box.right
        || event.clientY < box.top || event.clientY > box.bottom
    }

    const removePointerDown = on(element, 'pointerdown', (event) => {
      startedOnBackdrop = isBackdrop(event)
    })

    const removeClick = on(element, 'click', (event) => {
      if (startedOnBackdrop && isBackdrop(event)) dismiss(entries.at(-1), 'backdrop')
      startedOnBackdrop = false
    })

    return () => {
      removePointerDown()
      removeClick()
    }
  }
</script>

{@render children()}

<dialog
  bind:this={dialog}
  class={dialogClass}
  aria-labelledby={visible && `${hostId}-title-${visible.id}`}
  aria-describedby={visible?.content.options.description ? `${hostId}-description-${visible.id}` : undefined}
  oncancel={handleEscape}
  onclose={() => {
    if (!dialog?.open) presentation.closeActive()
  }}
  {@attach attachBackdrop}
>
  {#each rendered as entry (entry.id)}
    {@const Body = entry.content.component}
    {@const { title, description } = entry.content.options}
    {@const titleProps = { id: `${hostId}-title-${entry.id}`, tabindex: -1, 'data-modal-title': '' } as const}
    {@const descriptionProps = { id: `${hostId}-description-${entry.id}` }}
    <div data-modal-entry={entry.id} hidden={entry.id !== visible?.id} inert={entry.id !== visible?.id}>
      {#snippet body()}
        <svelte:boundary onerror={entry.fail}>
          <Body {...entry.content.props} />
        </svelte:boundary>
      {/snippet}
      {#if frame}
        {@render frame({ title, description, body, cancel: () => entry.cancel('user'), titleProps, descriptionProps })}
      {:else}
        <h2 {...titleProps}>{title}</h2>
        {#if description}<p {...descriptionProps}>{description}</p>{/if}
        {@render body()}
      {/if}
    </div>
  {/each}
</dialog>
