<script lang="ts">
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
</script>

<svelte:head><title>Sign in — HackSubmit</title></svelte:head>

<div class="max-w-sm mx-auto mt-16">
  <h1 class="text-2xl font-bold mb-2">Sign in</h1>
  <p class="text-gray-500 mb-8">Use your Google or GitHub account.</p>

  {#if data.error}
    <p class="text-red-600 text-sm mb-4">Authentication failed. Please try again.</p>
  {/if}

  <div class="flex flex-col gap-3">
    <form method="POST" action="?/google">
      <button
        type="submit"
        class="w-full border rounded px-4 py-2 text-sm font-medium hover:bg-gray-50"
      >
        Continue with Google
      </button>
    </form>

    <form method="POST" action="?/github">
      <button
        type="submit"
        class="w-full border rounded px-4 py-2 text-sm font-medium hover:bg-gray-50"
      >
        Continue with GitHub
      </button>
    </form>
  </div>
</div>
