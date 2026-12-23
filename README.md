# modal-as-promise

Typed, awaitable, headless modals for Svelte 5. See the [package README](packages/modal-as-promise/README.md) for setup and usage.

- `packages/modal-as-promise` is the published library.
- `examples/svelte` is an app that uses it through its public imports, with a native and a Bits UI host.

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
