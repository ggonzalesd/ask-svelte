import type { Component } from 'svelte'
import type { ModalCancellationReason, ModalProps, Modals } from '../src/lib/index.js'

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false
declare function assertType<_T extends true>(): void

declare const ask: Modals['ask']
declare const Edit: Component<ModalProps<{ title: string }, { savedTitle: string }>>
declare const Confirm: Component<ModalProps<{}, boolean>>
declare const Notice: Component<ModalProps<{ tone?: 'info' | 'warning' }>>
declare const EditOrCreate: Component<ModalProps<{ kind: 'new' } | { kind: 'edit'; id: number }, string>>

export async function results(): Promise<void> {
  const edited = await ask(Edit, { title: 'Edit', props: { title: 'Draft' } })
  if (edited.ok) assertType<Equal<typeof edited.value, { savedTitle: string }>>()
  else assertType<Equal<typeof edited.reason, ModalCancellationReason>>()

  const { ok, value } = await ask(Confirm, { title: 'Confirm' })
  if (ok) assertType<Equal<typeof value, boolean>>()

  const notice = await ask(Notice, { title: 'Notice' })
  if (notice.ok) assertType<Equal<typeof notice.value, void>>()
}

export function inputs(): void {
  void ask(Notice, { title: 'Notice', props: { tone: 'info' } })
  void ask(EditOrCreate, { title: 'Create', props: { kind: 'new' } })
  void ask(EditOrCreate, { title: 'Edit', props: { kind: 'edit', id: 1 } })

  // @ts-expect-error Each variant of a union keeps its own required props.
  void ask(EditOrCreate, { title: 'Edit', props: { kind: 'edit' } })

  // @ts-expect-error Required component props make `props` required.
  void ask(Edit, { title: 'Edit' })

  // @ts-expect-error The component determines the prop types.
  void ask(Edit, { title: 'Edit', props: { title: 123 } })

  // @ts-expect-error Unknown props are rejected.
  void ask(Edit, { title: 'Edit', props: { title: 'Draft', extra: true } })

  // @ts-expect-error The host supplies the modal controls.
  void ask(Confirm, { title: 'Confirm', props: { modal: { resolve: () => {}, cancel: () => {} } } })

  // @ts-expect-error A title is required to give the dialog an accessible name.
  void ask(Confirm, {})
}
