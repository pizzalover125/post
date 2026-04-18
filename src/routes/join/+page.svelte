<script lang="ts">
  import type { ActionData } from './$types'
  let { form }: { form: ActionData } = $props()
</script>

<svelte:head><title>join event — post</title></svelte:head>

<div style="max-width: 22rem; margin-top: var(--space-20);">
  <h1 class="mb-2">join event</h1>
  <p class="mb-10" style="color: var(--text-muted); font-size: 0.875rem;">
    Enter the code your organizer shared.
  </p>

  {#if form?.error}
    <div class="alert alert-error mb-6">{form.error}</div>
  {/if}

  <form method="POST" style="display: flex; flex-direction: column; gap: var(--space-4);">
    <input
      name="code"
      type="text"
      required
      maxlength="8"
      class="input text-mono"
      style="text-transform: uppercase; letter-spacing: 0.35em; text-align: center; font-size: 1.5rem; padding: var(--space-4);"
      placeholder="ABCD1234"
      autocomplete="off"
    />
    <button type="submit" class="btn btn-primary w-full" style="padding: var(--space-3);">
      join
    </button>
  </form>
</div>
