<script lang="ts">
  import type { ActionData } from './$types'
  let { form }: { form: ActionData } = $props()
</script>

<svelte:head><title>new event — post</title></svelte:head>

<div style="max-width: 32rem;">
  <div class="page-head">
    <div>
      <p class="text-sm text-muted mb-2"><a href="/dashboard">dashboard</a> / new event</p>
      <h1>new event</h1>
    </div>
  </div>

  {#if form?.error}
    <div class="alert alert-error mb-6">{form.error}</div>
  {/if}

  <form method="POST" style="display: flex; flex-direction: column; gap: var(--space-6);">
    <div class="field">
      <label for="name" class="label">Event name</label>
      <input id="name" name="name" type="text" required class="input" placeholder="My Hackathon 2026" />
    </div>

    <div class="field">
      <label for="description" class="label">Description</label>
      <textarea id="description" name="description" required rows="4" class="input" placeholder="What is this hackathon about?"></textarea>
    </div>

    <div class="field">
      <label for="date" class="label">Date</label>
      <input id="date" name="date" type="date" required class="input" style="width: fit-content;" />
    </div>

    <div>
      <button type="submit" class="btn btn-primary" style="padding: var(--space-3) var(--space-8);">
        create event
      </button>
    </div>
  </form>
</div>
