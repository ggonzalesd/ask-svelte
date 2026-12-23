<script lang="ts">
  import type { ModalProps } from '../../src/index.js'

  let { modal }: ModalProps<{}> = $props()
</script>

<div class="nested">
  <button id="done" data-modal-autofocus onclick={() => modal.resolve()}>Done</button>
</div>
