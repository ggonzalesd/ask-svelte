import { fileURLToPath } from 'node:url'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

const library = fileURLToPath(new URL('../../packages/ask-svelte/src', import.meta.url))

export default defineConfig(({ command }) => ({
  plugins: [svelte()],
  resolve: {
    dedupe: ['svelte'],
    // Development reads the library source. Builds use the package as published.
    alias: command === 'serve'
      ? { 'ask-svelte': `${library}/index.ts` }
      : {},
  },
}))
