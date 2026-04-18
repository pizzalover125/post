<script lang="ts">
  import type { ActionData, PageData } from './$types'

  let { data, form }: { data: PageData; form: ActionData } = $props()
  let username = $state(data.profile?.username || '')
</script>

<svelte:head><title>Setup your profile — Post</title></svelte:head>

<div class="card mt-16" style="max-width: 24rem; margin-inline: auto;">
  <h1 class="mb-2">Enter a username</h1>
  <p class="text-muted mb-8 text-sm">Choose a unique username to represent you on Post.</p>

  {#if form?.error}
    <p class="text-error text-sm mb-4">{form.error}</p>
  {/if}

  <form method="POST" class="stack">
    <div class="stack-sm">
      <label for="username" class="text-sm font-bold">Username</label>
      <input
        id="username"
        name="username"
        type="text"
        required
        minlength="3"
        maxlength="20"
        pattern="^[a-z0-9_]+$"
        class="input"
        bind:value={username}
        placeholder="johndoe"
        autocomplete="off"
      />
      <p class="text-xs text-muted">Letters, numbers, and underscores only.</p>
    </div>
    
    <div class="mt-4">
      <button
        type="submit"
        class="btn btn-primary w-full"
      >
        Finish setup
      </button>
    </div>
  </form>
</div>
