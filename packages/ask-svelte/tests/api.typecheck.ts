import type { Component } from 'svelte'
import type { AskProps, Stack } from '../src/index.js'

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false
declare function assertType<_T extends true>(): void

declare const ask: Stack['ask']
declare const Notice: Component<AskProps>
declare const Rename: Component<AskProps<string, { name: string }>>
declare const Edit: Component<AskProps<{ id: number }, boolean, { size?: 'normal' | 'wide' }>>
declare const Pick: Component<AskProps<void, number, { options: number[] }>>
declare const Save: Component<AskProps<{ kind: 'new' } | { kind: 'edit'; id: number }, string>>

export async function outputs(): Promise<void> {
  const renamed = await ask({ component: Rename, input: 'Draft' })
  if (renamed.ok) assertType<Equal<typeof renamed.output, { name: string }>>()
  else assertType<Equal<typeof renamed.reason, 'cancelled' | 'aborted'>>()

  const { ok, output } = await ask({ component: Pick, props: { options: [1, 2] } })
  if (ok) assertType<Equal<typeof output, number>>()

  const [first, second] = await Promise.all([
    ask({ component: Edit, input: { id: 1 } }),
    ask({ component: Rename, input: 'Draft' }),
  ])
  if (first.ok) assertType<Equal<typeof first.output, boolean>>()
  if (second.ok) assertType<Equal<typeof second.output, { name: string }>>()
}

export function requests(signal: AbortSignal): void {
  void ask({ component: Notice, signal })
  void ask({ component: Edit, input: { id: 1 }, props: { size: 'wide' } })
  void ask({ component: Save, input: { kind: 'edit', id: 1 } })

  // @ts-expect-error The component needs an input.
  void ask({ component: Rename })

  // @ts-expect-error The component determines the input type.
  void ask({ component: Rename, input: 1 })

  // @ts-expect-error Each variant of a union keeps its own required fields.
  void ask({ component: Save, input: { kind: 'edit' } })

  // @ts-expect-error Required component props make `props` required.
  void ask({ component: Pick })

  // @ts-expect-error The component determines the prop types.
  void ask({ component: Edit, input: { id: 1 }, props: { size: 'huge' } })

  // @ts-expect-error The host supplies the controls.
  void ask({ component: Notice, props: { cancel: () => {} } })

  // @ts-expect-error `signal` belongs on the request, not in its props.
  void ask({ component: Notice, props: { signal } })
}
