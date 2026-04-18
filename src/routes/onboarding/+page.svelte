<script lang="ts">
  import type { ActionData, PageData } from './$types'

  let { data, form }: { data: PageData; form: ActionData } = $props()
  let username = $state('')
  $effect(() => { username = data.profile?.username ?? '' })
</script>

<svelte:head><title>choose a username — post</title></svelte:head>

<div style="max-width: 22rem; margin-top: var(--space-20);">
  <h1 class="mb-2">choose a username</h1>
  <p class="mb-10" style="color: var(--text-muted); font-size: 0.875rem; line-height: 1.7;">
    Pick something unique. Letters, numbers, and underscores only.
  </p>

  {#if form?.error}
    <div class="alert alert-error mb-6">{form.error}</div>
  {/if}

  <form method="POST" style="display: flex; flex-direction: column; gap: var(--space-4);">
    <div class="field">
      <label for="username" class="label">Username</label>
      <input
        id="username"
        name="username"
        type="text"
        required
        minlength="3"
        maxlength="20"
        pattern="^[a-z0-9_]+$"
        class="input text-mono"
        bind:value={username}
        placeholder="yourname"
        autocomplete="off"
        style="letter-spacing: 0.03em;"
      />
      <p class="field-hint">3–20 chars · a–z, 0–9, _</p>
    </div>

    <button type="submit" class="btn btn-primary w-full" style="padding: var(--space-3); margin-top: var(--space-2);">
      finish setup
    </button>
  </form>
</div>
