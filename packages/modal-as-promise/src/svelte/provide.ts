import { onDestroy, type Component } from 'svelte'
import { createModalStack, type ModalEntry } from '../core/stack.js'
import { setModals } from './context.js'
import type { AskOptions, ModalComponentProps, ModalOptions, ModalOutput } from './types.js'

export interface ModalPresentation {
  readonly component: Component
  readonly props: Record<string, unknown>
  readonly options: ModalOptions
  readonly opener: HTMLElement | null
}

export type PresentedModal = ModalEntry<ModalPresentation>

/** Call during host initialization. Every host shares this behavior and differs only in how it renders. */
export function provideModals(onChange: (entries: readonly PresentedModal[]) => void): void {
  const stack = createModalStack<ModalPresentation>(onChange)

  setModals({
    ask<Props extends ModalComponentProps>(component: Component<Props>, options: AskOptions<Props>) {
      if (typeof document === 'undefined') {
        return Promise.resolve({ ok: false, reason: 'unavailable' })
      }

      const opener = document.activeElement
      return stack.ask<ModalOutput<Props>>(
        (modal) => ({
          component: component as Component,
          props: { ...options.props, modal },
          options,
          opener: opener instanceof HTMLElement ? opener : null,
        }),
        options.signal,
      )
    },
  })

  onDestroy(stack.destroy)
}

export function dismiss(entry: PresentedModal | undefined, reason: 'escape' | 'backdrop'): void {
  if (entry?.content.options.dismissible !== false) entry?.cancel(reason)
}
