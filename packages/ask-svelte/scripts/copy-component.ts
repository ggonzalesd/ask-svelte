const source = new URL('../src/', import.meta.url)
const destination = new URL('../dist/', import.meta.url)

for (const name of ['Host.svelte', 'Host.svelte.d.ts']) {
  await Bun.write(new URL(name, destination), Bun.file(new URL(name, source)))
}
