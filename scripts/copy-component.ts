const source = new URL('../src/lib/', import.meta.url)
const destination = new URL('../dist/', import.meta.url)

for (const component of ['svelte/ModalHost.svelte', 'bits-ui/BitsModalHost.svelte']) {
  for (const name of [component, `${component}.d.ts`]) {
    await Bun.write(new URL(name, destination), Bun.file(new URL(name, source)))
  }
}
