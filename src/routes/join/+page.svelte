<script lang="ts">
  import type { ActionData } from './$types'

  let { form }: { form: ActionData } = $props()
</script>

<svelte:head><title>Join Event — HackSubmit</title></svelte:head>

<div class="max-w-sm mx-auto mt-16">
  <h1 class="text-2xl font-bold mb-2">Join an event</h1>
  <p class="text-gray-500 mb-6 text-sm">Enter the join code shared by the organizer.</p>

  {#if form?.error}
    <p class="text-red-600 text-sm mb-4">{form.error}</p>
  {/if}

  <form method="POST" class="space-y-4">
    <input
      name="code"
      type="text"
      required
      maxlength="8"
      class="w-full border rounded px-3 py-2 text-sm tracking-widest uppercase"
      placeholder="ABCD1234"
      autocomplete="off"
    />
    <button
      type="submit"
      class="w-full bg-black text-white px-4 py-2 rounded text-sm font-medium hover:bg-gray-800"
    >
      Join
    </button>
  </form>
</div>
