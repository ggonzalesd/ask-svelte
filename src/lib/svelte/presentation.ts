import type { PresentedModal } from './provide.js'

export function createDialogPresentation() {
  let displayed: readonly PresentedModal[] = []
  let firstOpener: HTMLElement | null = null

  function sync(dialog: HTMLDialogElement, entries: readonly PresentedModal[]): void {
    const previous = displayed
    const active = entries.at(-1)
    displayed = entries

    if (!active) {
      if (dialog.open) dialog.close()
      firstOpener?.focus({ preventScroll: true })
      firstOpener = null
      return
    }

    if (!previous.length) firstOpener = entries[0]?.content.opener ?? null
    const wasOpen = dialog.open
    if (!wasOpen) dialog.showModal()
    if (wasOpen && previous.at(-1)?.id === active.id) return

    const panel = dialog.querySelector<HTMLElement>(`[data-modal-entry="${active.id}"]`)
    if (!panel) return

    const previousIndex = previous.findIndex(({ id }) => id === active.id)
    const opener = previousIndex >= 0 ? previous[previousIndex + 1]?.content.opener : null
    const preferred = panel.contains(opener ?? null)
      ? opener
      : panel.querySelector<HTMLElement>('[data-modal-autofocus]')

    preferred?.focus({ preventScroll: true })
    if (!preferred || dialog.ownerDocument.activeElement !== preferred) {
      panel.querySelector<HTMLElement>('[data-modal-title]')?.focus({ preventScroll: true })
    }
  }

  function closeActive(): void {
    displayed.at(-1)?.cancel('user')
  }

  return { sync, closeActive }
}

/** Resolves once the closing dialog and its backdrop stop animating. */
export async function exitAnimations(dialog: HTMLDialogElement): Promise<void> {
  const animations = dialog.getAnimations({ subtree: true }).filter(({ effect }) =>
    effect instanceof KeyframeEffect && effect.target === dialog)
  await Promise.allSettled(animations.map(({ finished }) => finished))
}
