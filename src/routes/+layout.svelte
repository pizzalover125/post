<script lang="ts">
  import '../app.css'
  import type { LayoutData } from './$types'
  import type { Snippet } from 'svelte'

  let { data, children }: { data: LayoutData; children: Snippet } = $props()
</script>

<nav class="border-b px-6 py-3 flex items-center justify-between">
  <a href="/" class="font-semibold text-lg">HackSubmit</a>
  <div class="flex gap-4 items-center">
    {#if data.user}
      <a href="/dashboard" class="text-sm">Dashboard</a>
      <form method="POST" action="/logout">
        <button type="submit" class="text-sm text-gray-500">Sign out</button>
      </form>
    {:else}
      <a href="/login" class="text-sm">Sign in</a>
    {/if}
  </div>
</nav>

<main class="max-w-4xl mx-auto px-6 py-8">
  {@render children()}
</main>
