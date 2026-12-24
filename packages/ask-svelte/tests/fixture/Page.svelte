<script lang="ts">
  import type { Stack } from '../../src/index.js'
  import Broken from './Broken.svelte'
  import Editor from './Editor.svelte'
  import Question from './Question.svelte'
  import { modals, panel, queue } from './stacks.js'

  let result = $state<unknown>()

  async function askAll(stack: Stack): Promise<void> {
    result = await Promise.all(['one', 'two', 'three'].map((input) => stack.ask({ component: Question, input })))
  }
</script>

<button id="edit" onclick={async () => { result = await modals.ask({ component: Editor, input: 'draft' }) }}>Edit</button>
<button id="all" onclick={() => askAll(modals)}>All</button>
<button id="queued" onclick={() => askAll(queue)}>Queued</button>
<button id="steps" onclick={() => askAll(panel)}>Steps</button>
<button id="slow" onclick={async () => {
  result = await modals.ask({ component: Question, input: 'slow', props: { duration: 800 } })
}}>Slow</button>
<button id="broken" onclick={async () => {
  result = await modals.ask({ component: Broken }).catch((error: Error) => error.message)
}}>Broken</button>
{#if result}<pre id="result">{JSON.stringify(result)}</pre>{/if}
