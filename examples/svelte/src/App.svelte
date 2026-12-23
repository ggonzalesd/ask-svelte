<script lang="ts">
  import AppModals from './modals/AppModals.svelte'
  import TaskBoard from './TaskBoard.svelte'

  const host = new URLSearchParams(location.search).get('host') === 'bits' ? 'bits' : 'native'
</script>

<nav class="hosts" aria-label="Host del modal">
  <a href="?host=native" aria-current={host === 'native' ? 'page' : undefined}>&lt;dialog&gt; nativo</a>
  <a href="?host=bits" aria-current={host === 'bits' ? 'page' : undefined}>Bits UI</a>
</nav>

<AppModals {host}>
  <TaskBoard />
</AppModals>
