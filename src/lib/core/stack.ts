import type { ModalCancellationReason, ModalControls, ModalResult } from './types.js'

export interface ModalEntry<Content> {
  readonly id: number
  readonly content: Content
  readonly cancel: (reason: ModalCancellationReason) => void
  readonly fail: (error: unknown) => void
}

export function createModalStack<Content>(
  onChange: (entries: readonly ModalEntry<Content>[]) => void,
) {
  const entries = new Map<number, ModalEntry<Content>>()
  let nextId = 0
  let destroyed = false

  function notify(): void {
    onChange([...entries.values()])
  }

  function ask<Output>(
    createContent: (controls: ModalControls<Output>) => Content,
    signal?: AbortSignal,
  ): Promise<ModalResult<Output>> {
    if (destroyed) return Promise.resolve({ ok: false, reason: 'host-destroyed' })
    if (signal?.aborted) return Promise.resolve({ ok: false, reason: 'aborted' })

    return new Promise((resolve, reject) => {
      const id = nextId++

      function settle(finish: () => void): void {
        if (!entries.delete(id)) return
        signal?.removeEventListener('abort', abort)
        finish()
        if (!destroyed) notify()
      }

      function cancel(reason: ModalCancellationReason): void {
        settle(() => resolve({ ok: false, reason }))
      }

      function abort(): void {
        cancel('aborted')
      }

      const content = createContent({
        resolve: (value) => settle(() => resolve({ ok: true, value })),
        cancel: () => cancel('user'),
      })

      if (destroyed) {
        resolve({ ok: false, reason: 'host-destroyed' })
        return
      }
      if (signal?.aborted) {
        resolve({ ok: false, reason: 'aborted' })
        return
      }

      entries.set(id, { id, content, cancel, fail: (error) => settle(() => reject(error)) })
      signal?.addEventListener('abort', abort, { once: true })
      notify()
    })
  }

  function destroy(): void {
    if (destroyed) return
    destroyed = true
    if (!entries.size) return

    for (const entry of entries.values()) entry.cancel('host-destroyed')
    notify()
  }

  return { ask, destroy }
}
