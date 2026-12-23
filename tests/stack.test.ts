import { describe, expect, mock, test } from 'bun:test'
import { createModalStack, type ModalEntry } from '../src/lib/core/stack.js'
import type { ModalControls } from '../src/lib/core/types.js'

function setup() {
  let entries: readonly ModalEntry<ModalControls<string>>[] = []
  const onChange = mock((next: typeof entries) => {
    entries = next
  })
  const stack = createModalStack(onChange)

  return {
    ...stack,
    open: (signal?: AbortSignal) => stack.ask<string>((controls) => controls, signal),
    get entries() { return entries },
    onChange,
  }
}

describe('modal stack', () => {
  test('settles a request once when completion races with cancellation', async () => {
    const stack = setup()
    const controller = new AbortController()
    const result = stack.open(controller.signal)
    const active = stack.entries.at(-1)!

    active.content.resolve('saved')
    controller.abort()
    active.content.cancel()

    expect(await result).toEqual({ ok: true, value: 'saved' })
    expect(stack.entries).toEqual([])
    expect(stack.onChange).toHaveBeenCalledTimes(2)
  })

  test('keeps the existing entry mounted in the stack while a new one is active', async () => {
    const stack = setup()
    const editorResult = stack.open()
    const editor = stack.entries.at(-1)!
    const pickerResult = stack.open()
    const picker = stack.entries.at(-1)!

    expect(stack.entries).toEqual([editor, picker])
    picker.cancel('escape')
    expect(await pickerResult).toEqual({ ok: false, reason: 'escape' })
    expect(stack.entries.at(-1)).toBe(editor)
    editor.content.resolve('draft')
    expect(await editorResult).toEqual({ ok: true, value: 'draft' })
  })

  test('aborts only the requested entry, including one below the active entry', async () => {
    const stack = setup()
    const controller = new AbortController()
    const first = stack.open(controller.signal)
    const second = stack.open()
    const active = stack.entries.at(-1)!

    controller.abort()
    expect(await first).toEqual({ ok: false, reason: 'aborted' })
    expect(stack.entries).toEqual([active])
    active.content.cancel()
    expect(await second).toEqual({ ok: false, reason: 'user' })
  })

  test('handles a signal aborted before opening or during content setup', async () => {
    const stack = setup()
    const first = new AbortController()
    const second = new AbortController()
    first.abort()

    const createContent = mock((controls: ModalControls<string>) => {
      second.abort()
      return controls
    })

    expect(await stack.ask<string>(createContent, first.signal)).toEqual({
      ok: false,
      reason: 'aborted',
    })
    expect(createContent).not.toHaveBeenCalled()
    expect(await stack.ask<string>(createContent, second.signal)).toEqual({
      ok: false,
      reason: 'aborted',
    })
    expect(stack.onChange).not.toHaveBeenCalled()
  })

  test('settles every pending result when the host is destroyed', async () => {
    const stack = setup()
    const pending = [stack.open(), stack.open()]
    stack.destroy()
    stack.destroy()

    const cancelled = { ok: false, reason: 'host-destroyed' } as const
    expect(await Promise.all(pending)).toEqual([cancelled, cancelled])
    expect(await stack.open()).toEqual(cancelled)
    expect(stack.entries).toEqual([])
    expect(stack.onChange).toHaveBeenCalledTimes(3)
  })

  test('rejects on render failure and leaves another host untouched', async () => {
    const firstHost = setup()
    const secondHost = setup()
    const failure = new Error('Rendering failed')
    const result = firstHost.open()
    const assertion = expect(result).rejects.toBe(failure)
    const other = secondHost.open()

    firstHost.entries.at(-1)!.fail(failure)

    await assertion
    expect(firstHost.entries).toEqual([])
    expect(secondHost.entries).toHaveLength(1)
    secondHost.entries.at(-1)!.content.resolve('other')
    expect(await other).toEqual({ ok: true, value: 'other' })
  })
})
