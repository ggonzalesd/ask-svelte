# ask-svelte

Open a Svelte 5 component and await its typed output. See the [package README](packages/ask-svelte/README.md) for setup and usage.

- `packages/ask-svelte` is the published library.
- `examples/svelte` is an app that uses it through its public imports, with modals, toasts, a queue, and a panel. `src/import` is a longer flow: a wizard, conflicts, and an upload that can fail or stop.
- `examples/comparison` builds the same screen with and without the library, on a native `<dialog>` and on Bits UI. The same tests run against all four. `bun run --cwd examples/comparison measure` prints their size.

## Develop

```sh
mise run setup
mise run dev
```

`dev` opens the example with the library aliased to its source, so changes to either reload. Types come from `dist/`: run `mise run build` after changing the public API.

```sh
mise run verify
```

`verify` checks, tests, and builds the library, then checks and builds the example against that build. The browser tests need Chromium or Chrome; set `CHROME_PATH` if it is not on your `PATH`.
