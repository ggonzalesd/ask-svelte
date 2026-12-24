<script lang="ts">
  import { untrack } from 'svelte'
  import type { AskProps } from '../../src/index.js'
  import Self from './Editor.svelte'
  import { modals } from './stacks.js'

  let { input, resolve, cancel }: AskProps<string, string> = $props()
  let name = $state(untrack(() => input))
</script>

<dialog {@attach (element) => element.showModal()} onclose={cancel}>
  <input id="name" bind:value={name} />
  <button id="nest" onclick={() => modals.ask({ component: Self, input: 'nested' })}>Nest</button>
  <button id="save" onclick={() => resolve(name)}>Save</button>
</dialog>
