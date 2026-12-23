<script module lang="ts">
  export interface Draft {
    readonly name: string
    readonly option: string
  }
</script>

<script lang="ts">
  import { Select } from 'bits-ui'
  import { untrack } from 'svelte'
  import { getModals, type ModalProps } from '../../src/index.js'
  import Nested from './Nested.svelte'

  let { name, modal }: ModalProps<{ name: string }, Draft> = $props()
  const { ask } = getModals()
  const options = ['one', 'two', 'three', 'four', 'five', 'six']
  let value = $state(untrack(() => name))
  let option = $state('one')
</script>

<div class="editor">
  <input id="name" bind:value data-modal-autofocus />
  <button id="nest" onclick={() => ask(Nested, { title: 'Nested' })}>Nest</button>
  <button id="cancel" onclick={modal.cancel}>Cancel</button>
  <button id="save" onclick={() => modal.resolve({ name: value, option })}>Save</button>
  <Select.Root type="single" bind:value={option}>
    <Select.Trigger id="select">{option}</Select.Trigger>
    <Select.Portal disabled>
      <Select.Content id="options" strategy="fixed">
        {#each options as item (item)}
          <Select.Item id={`option-${item}`} value={item} label={item}>{item}</Select.Item>
        {/each}
      </Select.Content>
    </Select.Portal>
  </Select.Root>
</div>
