# modal-as-promise

Open a Svelte 5 component, await its typed result, and continue in the same function. An editor can open a picker while keeping its draft mounted. When the picker closes, the host restores focus to the control that opened it.

## Run the demo

```sh
mise run setup
mise run dev
```

Switch between the native and Bits UI hosts at the top. Edit a task, change its title, and open the priority picker. Returning from the picker preserves the draft. Save or cancel to inspect the result returned by `ask()`.

## Use it in a Svelte app

Wrap your app in `<ModalHost>`. In SvelteKit, it can live in `+layout.svelte`.

```svelte
<script lang="ts">
  import { ModalHost } from 'modal-as-promise'
  import TaskBoard from './TaskBoard.svelte'
</script>

<ModalHost>
  <TaskBoard />
</ModalHost>
```

Define the input and the output on the modal component.

```svelte
<script lang="ts">
  import { untrack } from 'svelte'
  import type { ModalProps } from 'modal-as-promise'

  let { initialTitle, modal }: ModalProps<{ initialTitle: string }, string> = $props()
  let title = $state(untrack(() => initialTitle))
</script>

<label>Title <input bind:value={title} data-modal-autofocus /></label>
<button onclick={modal.cancel}>Cancel</button>
<button onclick={() => modal.resolve(title)}>Save</button>
```

Read the context during component initialization. Open the modal from an event handler.

```svelte
<script lang="ts">
  import { getModals } from 'modal-as-promise'
  import EditTitle from './EditTitle.svelte'

  const { ask } = getModals()
  let title = $state('Draft')

  async function edit() {
    const result = await ask(EditTitle, {
      title: 'Edit title',
      props: { initialTitle: title },
    })
    if (!result.ok) return
    title = result.value
  }
</script>

<button onclick={edit}>{title}</button>
```

## Behavior

- Each call returns `{ ok: true, value }` or `{ ok: false, reason }`. You can destructure it: `const { ok, value } = await ask(...)` still narrows `value` after checking `ok`. Rendering failures reject the promise.
- `options.props` is required only when the component has required props. The output type defaults to `void`, so `ModalProps<{ message: string }>` closes with `modal.resolve()`.
- `options.title` labels the dialog and `options.description` adds an optional description. The host focuses the heading unless the active component provides a focusable element with `data-modal-autofocus`.
- Escape and backdrop clicks dismiss the active modal by default. Set `dismissible: false` for a flow with explicit buttons.
- Pass an `AbortSignal` as `options.signal` to cancel a request. Unmounting a host cancels its pending requests. Each host owns its own stack, and only the top entry is interactive.
- The last modal stays mounted until its exit animation ends, while the promise settles immediately.

## Markup and styles

The library ships no CSS. Without a `frame`, `<ModalHost>` renders a plain `<dialog>` with an `<h2>`, an optional `<p>`, and the modal body. Pass `dialogClass` to style the dialog and `frame` to control everything inside it:

```svelte
<ModalHost dialogClass="my-dialog">
  {#snippet frame({ title, description, body, cancel, titleProps, descriptionProps })}
    <h2 {...titleProps}>{title}</h2>
    {#if description}<p {...descriptionProps}>{description}</p>{/if}
    {@render body()}
    <button onclick={cancel}>Close</button>
  {/snippet}
  <App />
</ModalHost>
```

Spread `titleProps` and `descriptionProps`: they give the dialog its accessible name, description, and fallback focus target.

## Use it with Bits UI

`modal-as-promise/bits-ui` presents the same modals through a Bits UI `Dialog`. `bits-ui` is an optional peer dependency. Your modal components and `ask()` calls stay the same.

```svelte
<script lang="ts">
  import { Dialog } from 'bits-ui'
  import { BitsModalHost } from 'modal-as-promise/bits-ui'
</script>

<BitsModalHost>
  {#snippet frame({ title, description, body, contentProps })}
    <Dialog.Portal>
      <Dialog.Overlay class="my-overlay" />
      <Dialog.Content {...contentProps} class="my-content">
        <Dialog.Title>{title}</Dialog.Title>
        {#if description}<Dialog.Description>{description}</Dialog.Description>{/if}
        {@render body()}
      </Dialog.Content>
    </Dialog.Portal>
  {/snippet}
  <App />
</BitsModalHost>
```

The host already renders `Dialog.Root`. Your own `Dialog.Content` wrapper works too, provided it forwards its props to the Bits UI one.

With the native `<ModalHost>`, floating Bits UI content such as `Select` must stay inside the dialog, because everything outside it is inert. Use `<Select.Portal disabled>` and `<Select.Content strategy="fixed">`. `<BitsModalHost>` does not need this.

## Verify and build

```sh
mise run verify
bun pm pack --dry-run
```

`mise run build` writes the library and declarations to `dist/`. The demo build goes to `dist-demo/`. The browser tests need Chromium or Chrome; set `CHROME_PATH` if it is not on your `PATH`.
