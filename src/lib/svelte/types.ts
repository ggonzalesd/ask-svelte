import type { Component, Snippet } from 'svelte'
import type { ModalControls, ModalResult } from '../core/types.js'

export type ModalProps<Input extends object, Output = void> = Input & {
  readonly modal: ModalControls<Output>
}

export interface ModalOptions {
  readonly title: string
  readonly description?: string
  readonly dismissible?: boolean
  readonly signal?: AbortSignal
}

export interface ModalFrame {
  readonly title: string
  readonly description: string | undefined
  readonly body: Snippet
  readonly cancel: () => void
}

export interface NativeModalFrame extends ModalFrame {
  /** Spread onto the heading: it names the dialog and receives fallback focus. */
  readonly titleProps: { readonly id: string; readonly tabindex: -1; readonly 'data-modal-title': '' }
  /** Spread onto the description when there is one. */
  readonly descriptionProps: { readonly id: string }
}

export interface ModalHostProps {
  readonly children: Snippet
  readonly frame?: Snippet<[NativeModalFrame]>
  readonly dialogClass?: string
}

export interface ModalComponentProps {
  readonly modal: ModalControls<never>
}

// Distributes over unions so each variant keeps its own required props.
export type ModalInput<Props> =
  Props extends unknown ? Omit<Props, 'modal'> & { readonly modal?: never } : never

export type AskOptions<Props extends ModalComponentProps> = ModalOptions & (
  {} extends ModalInput<Props>
    ? { readonly props?: ModalInput<Props> }
    : { readonly props: ModalInput<Props> }
)

export type ModalOutput<Props extends ModalComponentProps> =
  Props['modal'] extends ModalControls<infer Output> ? Output : never

export interface Modals {
  readonly ask: <Props extends ModalComponentProps>(
    component: Component<Props>,
    options: NoInfer<AskOptions<Props>>,
  ) => Promise<ModalResult<ModalOutput<Props>>>
}
