<script lang="ts">
  import '../app.css'
  import type { LayoutData } from './$types'
  import type { Snippet } from 'svelte'

  let { data, children }: { data: LayoutData; children: Snippet } = $props()
</script>

<nav class="navbar">
  <div class="container navbar-inner">
    <a href="/" class="nav-logo">Post</a>
    <div class="cluster">
      {#if data.user}
        <a href="/join" class="text-sm text-muted">Join event</a>
        <a href="/dashboard" class="text-sm">Dashboard</a>
        <form method="POST" action="/logout">
          <button type="submit" class="btn btn-ghost">Sign out</button>
        </form>
      {:else}
        <a href="/join" class="text-sm text-muted">Join event</a>
        <a href="/login" class="btn btn-primary" style="padding: var(--space-1) var(--space-3);">Sign in</a>
      {/if}
    </div>
  </div>
</nav>

<main class="container mt-8">
  {@render children()}
</main>
