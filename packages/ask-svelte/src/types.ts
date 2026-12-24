import type { Component, Snippet } from 'svelte'

export type AskResult<Output> =
  | { readonly ok: true; readonly output: Output; readonly reason?: undefined }
  | { readonly ok: false; readonly reason: 'cancelled' | 'aborted'; readonly output?: undefined }

/** Props of a component opened with `ask()`. */
export type AskProps<Input = void, Output = void, Props extends object = {}> = Props & {
  readonly input: Input
  readonly resolve: (output: Output) => void
  readonly cancel: () => void
  /** Aborts once the request settles. Pass it to nested `ask()` calls and to `fetch`. */
  readonly signal: AbortSignal
}

export interface AnyAskProps {
  readonly resolve: (output: never) => void
  readonly cancel: () => void
}

type InputOf<Props> = Props extends { readonly input: infer Input } ? Input : void
type OutputOf<Props extends AnyAskProps> =
  Props['resolve'] extends (output: infer Output) => void ? Output : never

// Distributes over unions so each variant keeps its own required props.
type ExtraProps<Props> = Props extends unknown
  ? Omit<Props, 'input' | 'resolve' | 'cancel' | 'signal'>
    & { readonly input?: never; readonly resolve?: never; readonly cancel?: never; readonly signal?: never }
  : never

export type AskRequest<Props extends AnyAskProps> = {
  readonly component: Component<Props>
  readonly signal?: AbortSignal
} & NoInfer<
  & (undefined extends InputOf<Props>
    ? { readonly input?: InputOf<Props> }
    : { readonly input: InputOf<Props> })
  & ({} extends ExtraProps<Props>
    ? { readonly props?: ExtraProps<Props> }
    : { readonly props: ExtraProps<Props> })
>

export interface StackItem {
  readonly id: number
}

export interface StackEntry extends StackItem {
  readonly component: Component<any>
  readonly props: object
  readonly fail: (error: unknown) => void
}

export interface Stack {
  /** Adds a component and settles when it resolves, cancels, or is aborted. */
  readonly ask: <Props extends AnyAskProps>(
    request: AskRequest<Props>,
  ) => Promise<AskResult<OutputOf<Props>>>
  /** Aborts every open request. */
  readonly abort: () => void
  /** Svelte store contract, used by `Host`. */
  readonly subscribe: (run: (entries: readonly StackEntry[]) => void) => () => void
}

export interface HostProps {
  readonly stack: Stack
  /** Lays out the open items. Without it, all of them render in order. */
  readonly children?: Snippet<[items: readonly StackItem[], render: Snippet<[StackItem]>]>
}
