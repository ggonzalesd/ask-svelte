<script lang="ts">
  import type { AskProps } from 'ask-svelte'
  import { askConfirm } from '../dialogs.js'
  import Modal from '../modals/Modal.svelte'
  import PickModal from '../modals/PickModal.svelte'
  import { modals } from '../stacks.js'
  import { assignees, priorities, type TaskDraft } from '../task.js'
  import { parseTasks } from './parse.js'

  let { resolve, cancel, signal }: AskProps<void, readonly TaskDraft[]> = $props()
  let step = $state<'write' | 'review'>('write')
  let text = $state('')
  // Keyed by the name as written, so going back a step loses nothing.
  let corrections = $state<Record<string, string>>({})

  const drafts = $derived(parseTasks(text).map((draft) => ({
    ...draft,
    assignee: corrections[draft.assignee] ?? draft.assignee,
  })))
  const isKnown = (name: string) => assignees.some((assignee) => assignee === name)
  const ready = $derived(drafts.every(({ assignee }) => isKnown(assignee)))

  async function close(): Promise<void> {
    if (!text.trim() || await askConfirm('¿Descartar la importación?', { confirm: 'Descartar', signal })) cancel()
  }

  async function pickAssignee(name: string): Promise<void> {
    const result = await modals.ask({
      component: PickModal,
      input: undefined,
      props: {
        title: `¿Quién es «${name}»?`,
        options: Object.fromEntries(assignees.map((assignee) => [assignee, assignee])),
      },
      signal,
    })
    if (result.ok) corrections[name] = result.output
  }

  function submit(event: SubmitEvent): void {
    event.preventDefault()
    if (step === 'write') step = 'review'
    else if (ready) resolve(drafts)
  }
</script>

<Modal title={step === 'write' ? 'Importar tareas' : 'Revisar tareas'} size="wide" onclose={close}>
  <form class="modal-form" onsubmit={submit}>
    {#if step === 'write'}
      <label class="field">
        <span>Una por línea: título, prioridad, responsable</span>
        <textarea rows="6" bind:value={text}></textarea>
      </label>
    {:else}
      <ul class="drafts">
        {#each drafts as { title, priority, assignee }, index (index)}
          <li>
            <span>{title}</span>
            <span class="priority" data-priority={priority}>{priorities[priority]}</span>
            {#if isKnown(assignee)}
              <span class="assignee">{assignee}</span>
            {:else}
              <button type="button" class="button secondary" onclick={() => pickAssignee(assignee)}>
                Asignar «{assignee}»
              </button>
            {/if}
          </li>
        {/each}
      </ul>
    {/if}

    <div class="modal-actions">
      <button type="button" class="button secondary" onclick={close}>Cancelar</button>
      {#if step === 'write'}
        <button type="submit" class="button primary" disabled={!drafts.length}>Revisar</button>
      {:else}
        <button type="button" class="button secondary" onclick={() => { step = 'write' }}>Atrás</button>
        <button type="submit" class="button primary" disabled={!ready}>Importar</button>
      {/if}
    </div>
  </form>
</Modal>
