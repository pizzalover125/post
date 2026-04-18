<script lang="ts">
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
</script>

<svelte:head><title>{data.event.name} — Post</title></svelte:head>

<div class="page-header mb-12">
  <div>
    <p class="text-sm text-muted mb-2">
      <a href="/" class="hover-link">Post</a>
      <span style="margin-inline: var(--space-1);">/</span>
      {data.event.name}
    </p>
    <h1 class="mb-3">{data.event.name}</h1>
    <div class="cluster mb-4">
      <span class="text-sm text-muted">{data.event.date}</span>
      <span class="badge {data.event.status === 'open' ? 'badge-success' : ''}">{data.event.status}</span>
    </div>
    <p class="text-muted" style="max-width: 40rem; line-height: 1.7;">{data.event.description}</p>
  </div>
  <div class="flex-shrink-0">
    {#if data.membership?.role === 'attendee'}
      <a href="/events/{data.event.id}/submit" class="btn btn-primary">Submit project</a>
    {:else if !data.membership}
      <a href="/join" class="btn btn-secondary">Join event</a>
    {/if}
  </div>
</div>

<section>
  <div class="between mb-6">
    <h2>Projects <span class="text-muted" style="font-weight: 400; font-size: var(--text-base);">({data.projects.length})</span></h2>
  </div>

  {#if data.projects.length === 0}
    <div class="empty-state">
      <p style="margin-bottom: var(--space-2);">No projects submitted yet.</p>
      {#if data.membership?.role === 'attendee'}
        <a href="/events/{data.event.id}/submit" class="text-sm" style="color: var(--accent);">Be the first to submit →</a>
      {/if}
    </div>
  {:else}
    <div class="grid-auto-md">
      {#each data.projects as project}
        <a href="/projects/{project.id}" class="card" style="display: flex; flex-direction: column; justify-content: space-between; text-decoration: none;">
          <div>
            <h3 class="mb-2" style="font-size: var(--text-base);">{project.name}</h3>
            <p class="text-sm text-muted mb-4" style="display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-height: 1.6;">
              {project.description}
            </p>
          </div>
          <div class="between">
            <span class="text-xs text-muted">by {project.submitted_by_username}</span>
            <div class="cluster" style="--cluster-gap: var(--space-2);">
              {#if project.github_url}
                <span class="badge">GitHub</span>
              {/if}
              {#if project.demo_url}
                <span class="badge">Demo</span>
              {/if}
            </div>
          </div>
        </a>
      {/each}
    </div>
  {/if}
</section>
