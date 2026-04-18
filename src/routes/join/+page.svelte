<script lang="ts">
  import type { ActionData } from './$types'

  let { form }: { form: ActionData } = $props()
</script>

<svelte:head><title>Join Event — Post</title></svelte:head>

<div class="max-w-sm mx-auto mt-16 text-center">
  <h1 class="mb-2">Join an event</h1>
  <p class="text-muted text-sm mb-8">Enter the join code shared by your organizer.</p>

  {#if form?.error}
    <div class="mb-6" style="padding: var(--space-3) var(--space-4); border: 1px solid oklch(from var(--error) l c h / 0.3); background: oklch(from var(--error) l c h / 0.05); border-radius: var(--radius-md);">
      <p class="text-error text-sm">{form.error}</p>
    </div>
  {/if}

  <form method="POST" class="stack">
    <input
      name="code"
      type="text"
      required
      maxlength="8"
      class="input"
      style="text-transform: uppercase; letter-spacing: 0.3em; text-align: center; font-size: var(--text-xl); padding: var(--space-4); font-family: var(--font-mono);"
      placeholder="ABCD1234"
      autocomplete="off"
    />
    <button type="submit" class="btn btn-primary w-full" style="padding: var(--space-3);">
      Join event
    </button>
  </form>
</div>
