import type { AnyAskProps, AskRequest, AskResult, Stack, StackEntry } from './types.js'

/** Creates an independent list of open components. Render it with `Host`. */
export function createStack(): Stack {
  const subscribers = new Set<(entries: readonly StackEntry[]) => void>()
  const aborters = new Map<number, () => void>()
  let entries: readonly StackEntry[] = []
  let nextId = 0

  function update(next: readonly StackEntry[]): void {
    entries = next
    for (const run of [...subscribers]) run(entries)
  }

  function ask<Props extends AnyAskProps>(
    { component, input, props, signal }: AskRequest<Props>,
  ): Promise<AskResult<any>> {
    // A server shares its modules between requests, so nothing is stored there.
    if (typeof document === 'undefined' || signal?.aborted) {
      return Promise.resolve({ ok: false, reason: 'aborted' })
    }

    return new Promise((resolve, reject) => {
      const id = nextId++
      const settled = new AbortController()

      function settle(finish: () => void): void {
        if (!aborters.delete(id)) return
        signal?.removeEventListener('abort', abort)
        finish()
        update(entries.filter((entry) => entry.id !== id))
        settled.abort()
      }

      function abort(): void {
        settle(() => resolve({ ok: false, reason: 'aborted' }))
      }

      aborters.set(id, abort)
      signal?.addEventListener('abort', abort, { once: true })
      update([...entries, {
        id,
        component,
        props: {
          ...props,
          input,
          signal: settled.signal,
          resolve: (output: unknown) => settle(() => resolve({ ok: true, output })),
          cancel: () => settle(() => resolve({ ok: false, reason: 'cancelled' })),
        },
        fail: (error) => settle(() => reject(error)),
      }])
    })
  }

  return {
    ask,
    abort: () => [...aborters.values()].forEach((abort) => abort()),
    subscribe(run) {
      subscribers.add(run)
      run(entries)
      return () => subscribers.delete(run)
    },
  }
}
