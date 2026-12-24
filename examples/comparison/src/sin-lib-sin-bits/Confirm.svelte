<script lang="ts">
  import Modal from './Modal.svelte'

  interface Props {
    question: string
    onconfirm: () => void
    onclose: () => void
  }

  let { question, onconfirm, onclose }: Props = $props()
</script>

<Modal title={question} {onclose}>
  <button onclick={onclose}>No</button>
  <button onclick={onconfirm}>Sí, eliminar</button>
</Modal>
