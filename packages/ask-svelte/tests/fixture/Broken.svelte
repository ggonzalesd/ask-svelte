<script lang="ts">
  import type { AskProps } from '../../src/index.js'

  let { cancel: _cancel }: AskProps = $props()
  throw new Error('Rendering failed')
</script>
