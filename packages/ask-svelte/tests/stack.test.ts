import { afterEach, beforeEach, expect, test } from 'bun:test'
import type { Component } from 'svelte'
import { createStack } from '../src/stack.js'
import type { AskProps, StackEntry } from '../src/types.js'

type Props = AskProps<string, string>
const component = (() => {}) as unknown as Component<Props>

beforeEach(() => { globalThis.document = {} as Document })
afterEach(() => { Reflect.deleteProperty(globalThis, 'document') })

function setup() {
  const stack = createStack()
  let entries: readonly StackEntry[] = []
  stack.subscribe((next) => { entries = next })

  return {
    open: (input: string, signal?: AbortSignal) =>
      stack.ask({ component, input, ...(signal && { signal }) }),
    props: (index: number) => entries[index]!.props as Props,
    fail: (error: unknown) => entries[0]!.fail(error),
    inputs: () => entries.map(({ props }) => (props as Props).input),
    abort: stack.abort,
  }
}

test('settles parallel requests separately and in any order', async () => {
  const stack = setup()
  const all = Promise.all([stack.open('a'), stack.open('b'), stack.open('c')])
  expect(stack.inputs()).toEqual(['a', 'b', 'c'])

  stack.props(1).resolve('B')
  expect(stack.inputs()).toEqual(['a', 'c'])
  stack.props(0).cancel()
  stack.props(0).resolve('C')

  expect(await all).toEqual([
    { ok: false, reason: 'cancelled' },
    { ok: true, output: 'B' },
    { ok: true, output: 'C' },
  ])
  expect(stack.inputs()).toEqual([])
})

test('settles a request only once', async () => {
  const stack = setup()
  const controller = new AbortController()
  const result = stack.open('a', controller.signal)
  const { resolve, cancel } = stack.props(0)

  resolve('saved')
  controller.abort()
  cancel()
  expect(await result).toEqual({ ok: true, output: 'saved' })
})

test('a signal aborts only its own request', async () => {
  const stack = setup()
  const controller = new AbortController()
  const first = stack.open('a', controller.signal)
  void stack.open('b')

  controller.abort()
  expect(await first).toEqual({ ok: false, reason: 'aborted' })
  expect(stack.inputs()).toEqual(['b'])
  expect(await stack.open('c', controller.signal)).toEqual({ ok: false, reason: 'aborted' })
  expect(stack.inputs()).toEqual(['b'])
})

test('aborts the signal of a component once it settles, however it does', async () => {
  const stack = setup()
  const controller = new AbortController()
  const all = [stack.open('a'), stack.open('b'), stack.open('c', controller.signal), stack.open('d')]
  const props = all.map((_, index) => stack.props(index))
  const aborted = () => props.map(({ signal }) => signal.aborted)
  expect(aborted()).toEqual([false, false, false, false])

  props[0]!.resolve('A')
  expect(aborted()).toEqual([true, false, false, false])
  props[1]!.cancel()
  controller.abort()
  expect(aborted()).toEqual([true, true, true, false])
  stack.fail(new Error('Failed'))
  await expect(all[3]!).rejects.toThrow('Failed')
  expect(aborted()).toEqual([true, true, true, true])
})

test('a nested request closes with its parent', async () => {
  const stack = setup()
  const parent = stack.open('parent')
  const child = stack.open('child', stack.props(0).signal)
  const grandchild = stack.open('grandchild', stack.props(1).signal)

  stack.props(0).resolve('done')
  expect(await parent).toEqual({ ok: true, output: 'done' })
  expect(await child).toEqual({ ok: false, reason: 'aborted' })
  expect(await grandchild).toEqual({ ok: false, reason: 'aborted' })
  expect(stack.inputs()).toEqual([])
})

test('abort settles every request of that stack only', async () => {
  const modals = setup()
  const toasts = setup()
  const pending = Promise.all([modals.open('a'), modals.open('b')])
  void toasts.open('c')

  modals.abort()
  expect(await pending).toEqual([{ ok: false, reason: 'aborted' }, { ok: false, reason: 'aborted' }])
  expect(toasts.inputs()).toEqual(['c'])
})

test('rejects when a component fails', async () => {
  const stack = setup()
  const result = stack.open('a')
  const error = new Error('Rendering failed')
  stack.fail(error)
  await expect(result).rejects.toBe(error)
  expect(stack.inputs()).toEqual([])
})

test('keeps requests made before a host subscribes', () => {
  const stack = createStack()
  void stack.ask({ component, input: 'early' })
  let total = 0
  stack.subscribe((entries) => { total = entries.length })
  expect(total).toBe(1)
})

test('stores nothing on the server', async () => {
  Reflect.deleteProperty(globalThis, 'document')
  const stack = setup()
  expect(await stack.open('private')).toEqual({ ok: false, reason: 'aborted' })
  expect(stack.inputs()).toEqual([])
})
