import type { Dialog } from 'bits-ui'
import type { Snippet } from 'svelte'
import type { ModalFrame } from '../svelte/types.js'

export type BitsModalContentProps =
  Required<Pick<Dialog.ContentProps, 'onOpenAutoFocus' | 'onEscapeKeydown' | 'onInteractOutside'>>
  & { readonly 'data-modal-content': string }

export interface BitsModalFrame extends ModalFrame {
  /** Spread onto `Dialog.Content`. */
  readonly contentProps: BitsModalContentProps
}

export interface BitsModalHostProps {
  readonly children: Snippet
  readonly frame: Snippet<[BitsModalFrame]>
}
