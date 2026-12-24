# ask-svelte

Open a Svelte 5 component and await its typed output.

```ts
const result = await modals.ask({ component: EditTitle, input: 'Draft' })
if (!result.ok) return
save(result.output)
```

The library keeps a list of open components and settles a promise for each one. It has no opinion on markup, styles, or behavior, so a stack can hold modals, toasts, popups, queued notices, or panels.

## Use it

Create one stack for each kind of thing you open.

```ts
// stacks.ts
import { createStack } from 'ask-svelte'

export const modals = createStack()
export const toasts = createStack()
```

Place a `Host` where its items should render.

```svelte
<script lang="ts">
  import { Host } from 'ask-svelte'
  import { modals, toasts } from './stacks'
</script>

<Host stack={modals} />

<Host stack={toasts}>
  {#snippet children(items, render)}
    <div class="toasts">
      {#each items as item (item.id)}{@render render(item)}{/each}
    </div>
  {/snippet}
</Host>
```

Write a component. `AskProps<Input, Output, Props>` types what it receives and returns; each parameter is optional.

```svelte
<script lang="ts">
  import { Dialog } from 'bits-ui'
  import { untrack } from 'svelte'
  import type { AskProps } from 'ask-svelte'

  let { input, resolve, cancel }: AskProps<string, string> = $props()
  let title = $state(untrack(() => input))
</script>

<Dialog.Root bind:open={() => true, (open) => { if (!open) cancel() }}>
  <Dialog.Content>
    <input bind:value={title} />
    <button onclick={() => resolve(title)}>Save</button>
  </Dialog.Content>
</Dialog.Root>
```

The function binding keeps the dialog open until the request settles, so a component can also ask before it closes.

Call `ask()` from anywhere in the browser: a component, a store, or a plain module.

## Containers

`children` receives the open items, oldest first, and a `render` snippet. What you render decides the kind of stack:

- **Everything, stacked or listed:** omit `children`, or loop over `items`.
- **A queue:** render only the first item. The next one appears when it settles.

  ```svelte
  <Host stack={queue}>
    {#snippet children([first], render)}
      {#if first}{#key first.id}{@render render(first)}{/key}{/if}
    {/snippet}
  </Host>
  ```

- **One at a time, keeping the others' state:** render all of them and hide all but the last.

  ```svelte
  <Host stack={panel}>
    {#snippet children(items, render)}
      {#each items as item (item.id)}
        <div hidden={item !== items.at(-1)}>{@render render(item)}</div>
      {/each}
    {/snippet}
  </Host>
  ```

## Nest requests

A component also receives a `signal` that aborts once its request settles. Pass it to whatever should end with the component: other `ask()` calls, `fetch`, or an upload.

```ts
let { resolve, cancel, signal }: AskProps<void, string> = $props()

async function close() {
  const discard = await modals.ask({ component: Confirm, input: 'Discard the draft?', signal })
  if (discard.ok) cancel()
}
```

Without it, a nested request stays open when its parent closes.

## Test a flow

`ask()` returns a promise, so a flow can receive it as a dependency and run in tests without a browser.

```ts
interface Deps {
  askConfirm: (question: string) => Promise<boolean>
  remove: (id: number) => Promise<void>
}

export async function removeTask(id: number, deps: Deps) {
  if (await deps.askConfirm('Delete it?')) await deps.remove(id)
}

// app
await removeTask(id, {
  askConfirm: async (input) => (await modals.ask({ component: Confirm, input })).ok,
  remove: api.remove,
})

// test
await removeTask(1, { askConfirm: async () => false, remove })
expect(remove).not.toHaveBeenCalled()
```

## `ask()`

| Field | Purpose |
| --- | --- |
| `component` | The component to open. |
| `input` | The data it works on. Required when the component declares it. |
| `props` | Its other props, such as a size. Required when the component has required ones. |
| `signal` | An `AbortSignal` that closes it. |

It returns `{ ok: true, output }` or `{ ok: false, reason }`. The reason is `cancelled` when the component called `cancel()`, and `aborted` when the signal fired, `stack.abort()` was called, or its `Host` unmounted. If the component fails to render, the promise rejects.

- Requests are independent, so they can be nested or combined with `Promise.all`.
- Use one `Host` per stack. Requests made before it mounts wait for it.
- `input` is passed as is. Give it a `$state` object to update an open component.
- TypeScript cannot infer the type of a generic component here. Name it: `component: Pick<'low' | 'high'>`.
- On the server, `ask()` stores nothing and returns `aborted`.
- A component unmounts as soon as it settles. For an exit animation, use a Svelte transition with `|global`.
