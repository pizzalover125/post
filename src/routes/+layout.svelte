<script lang="ts">
  import '../app.css'
  import { page } from '$app/stores'
  import type { LayoutData } from './$types'
  import type { Snippet } from 'svelte'

  let { data, children }: { data: LayoutData; children: Snippet } = $props()
</script>

<nav class="navbar">
  <div class="container navbar-inner">
    <a href="/" class="nav-logo">post</a>
    <div class="cluster" style="--cluster-gap: var(--space-6);">
      {#if data.user}
        <a href="/join"      class="nav-link {$page.url.pathname === '/join'      ? 'active' : ''}">join</a>
        <a href="/dashboard" class="nav-link {$page.url.pathname === '/dashboard' ? 'active' : ''}">dashboard</a>
        <form method="POST" action="/logout">
          <button type="submit" class="btn-link nav-link">sign out</button>
        </form>
      {:else}
        <a href="/join"  class="nav-link">join event</a>
        <a href="/login" class="btn btn-primary" style="padding: 0.25rem 0.875rem;">sign in</a>
      {/if}
    </div>
  </div>
</nav>

<main class="container" style="padding-top: var(--space-12); padding-bottom: var(--space-20);">
  {@render children()}
</main>
