<script lang="ts">
  import type { ActionData } from './$types'

  let { form }: { form: ActionData } = $props()
</script>

<svelte:head><title>Create Event — HackSubmit</title></svelte:head>

<div class="max-w-lg">
  <h1 class="text-2xl font-bold mb-6">Create event</h1>

  {#if form?.error}
    <p class="text-red-600 text-sm mb-4">{form.error}</p>
  {/if}

  <form method="POST" class="space-y-4">
    <div>
      <label for="name" class="block text-sm font-medium mb-1">Event name</label>
      <input
        id="name"
        name="name"
        type="text"
        required
        class="w-full border rounded px-3 py-2 text-sm"
        placeholder="My Hackathon 2026"
      />
    </div>

    <div>
      <label for="description" class="block text-sm font-medium mb-1">Description</label>
      <textarea
        id="description"
        name="description"
        required
        rows="4"
        class="w-full border rounded px-3 py-2 text-sm"
        placeholder="What is this hackathon about?"
      ></textarea>
    </div>

    <div>
      <label for="date" class="block text-sm font-medium mb-1">Date</label>
      <input
        id="date"
        name="date"
        type="date"
        required
        class="w-full border rounded px-3 py-2 text-sm"
      />
    </div>

    <button
      type="submit"
      class="bg-black text-white px-6 py-2 rounded text-sm font-medium hover:bg-gray-800"
    >
      Create event
    </button>
  </form>
</div>
