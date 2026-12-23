<script lang="ts">
  import { getModals, type ModalResult } from '../../src/index.js'
  import Editor, { type Draft } from './Editor.svelte'

  const { ask } = getModals()
  let result = $state<ModalResult<Draft>>()

  async function open(): Promise<void> {
    result = await ask(Editor, { title: 'Editor', props: { name: 'draft' } })
  }
</script>

<button id="open" onclick={open}>Open</button>
{#if result}<pre id="result">{JSON.stringify(result)}</pre>{/if}
