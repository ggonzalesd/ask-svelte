<script lang="ts">
  import type { Snippet } from 'svelte'

  let { title, onclose, children }: { title: string; onclose: () => void; children: Snippet } = $props()

  function open(dialog: HTMLDialogElement) {
    const opener = document.activeElement as HTMLElement | null
    dialog.showModal()
    return () => {
      dialog.close()
      opener?.focus()
    }
  }
</script>

<dialog
  class="modal"
  aria-label={title}
  {@attach open}
  oncancel={(event) => {
    event.preventDefault()
    onclose()
  }}
  onclick={(event) => {
    if (event.target === event.currentTarget) onclose()
  }}
>
  <div class="modal-body">
    <h2>{title}</h2>
    {@render children()}
  </div>
</dialog>
