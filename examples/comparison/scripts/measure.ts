import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { build } from 'vite'

const source = join(import.meta.dir, '../src')
const versions = ['sin-lib-sin-bits', 'con-lib-sin-bits', 'sin-lib-con-bits', 'con-lib-con-bits']
const countLines = async (path: string) =>
  (await Bun.file(path).text()).split('\n').filter((line) => line.trim()).length

const rows = await Promise.all(versions.map(async (version) => {
  const directory = join(source, version)
  const files = await readdir(directory)
  const lines = Object.fromEntries(await Promise.all(
    files.map(async (file) => [file, await countLines(join(directory, file))] as const)))
  const modal = lines['Modal.svelte']!
  // Independent of formatting, unlike lines.
  const characters = (await Promise.all(files.filter((file) => file !== 'Modal.svelte').map(async (file) =>
    (await Bun.file(join(directory, file)).text()).replace(/\s/g, '').length))).reduce((sum, value) => sum + value, 0)
  const total = Object.values(lines).reduce((sum, value) => sum + value, 0)

  const workspace = await mkdtemp(join(tmpdir(), 'comparison-'))
  try {
    const entry = join(workspace, 'entry.ts')
    await Bun.write(entry, `import { mount } from ${JSON.stringify(Bun.resolveSync('svelte', import.meta.dir).replace('index-server', 'index-client'))}
import App from ${JSON.stringify(join(directory, 'App.svelte'))}
mount(App, { target: document.body })`)
    await build({
      configFile: false,
      root: join(import.meta.dir, '..'),
      logLevel: 'error',
      plugins: [svelte({ configFile: false })],
      build: { outDir: join(workspace, 'dist'), rollupOptions: { input: entry } },
    })
    const assets = join(workspace, 'dist/assets')
    const script = (await readdir(assets)).find((file) => file.endsWith('.js'))!
    const bytes = Bun.gzipSync(await Bun.file(join(assets, script)).bytes()).length
    return { version, 'app + modales': total - modal, caracteres: characters, 'Modal.svelte': modal, total, 'JS gzip (kB)': +(bytes / 1000).toFixed(1), ...lines }
  } finally {
    await rm(workspace, { recursive: true, force: true })
  }
}))

console.log('Líneas sin contar las vacías')
console.table(rows)
