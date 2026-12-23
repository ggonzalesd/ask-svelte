import { fileURLToPath } from 'node:url'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

const library = fileURLToPath(new URL('../../packages/modal-as-promise/src', import.meta.url))

export default defineConfig(({ command }) => ({
  plugins: [svelte()],
  resolve: {
    dedupe: ['svelte', 'bits-ui'],
    // Development reads the library source. Builds use the package as published.
    alias: command === 'serve'
      ? [
          { find: /^modal-as-promise$/, replacement: `${library}/index.ts` },
          { find: /^modal-as-promise\/bits-ui$/, replacement: `${library}/bits-ui/index.ts` },
        ]
      : [],
  },
}))
