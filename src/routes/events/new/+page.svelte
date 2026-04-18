<script lang="ts">
  import type { ActionData } from './$types'

  let { form }: { form: ActionData } = $props()
</script>

<svelte:head><title>Create Event — Post</title></svelte:head>

<div class="card" style="max-width: 40rem;">
  <h1 class="mb-6">Create event</h1>

  {#if form?.error}
    <p class="text-error text-sm mb-4">{form.error}</p>
  {/if}

  <form method="POST" class="stack">
    <div class="stack-sm">
      <label for="name" class="text-sm font-bold">Event name</label>
      <input
        id="name"
        name="name"
        type="text"
        required
        class="input"
        placeholder="My Hackathon 2026"
      />
    </div>

    <div class="stack-sm">
      <label for="description" class="text-sm font-bold">Description</label>
      <textarea
        id="description"
        name="description"
        required
        rows="4"
        class="input"
        placeholder="What is this hackathon about?"
      ></textarea>
    </div>

    <div class="stack-sm">
      <label for="date" class="text-sm font-bold">Date</label>
      <input
        id="date"
        name="date"
        type="date"
        required
        class="input"
        style="width: auto;"
      />
    </div>

    <div class="mt-4">
      <button
        type="submit"
        class="btn btn-primary"
      >
        Create event
      </button>
    </div>
  </form>
</div>
