<script lang="ts">
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
</script>

<svelte:head><title>{data.event.name} — post</title></svelte:head>

<div class="page-head">
  <div>
    <h1 class="mb-3">{data.event.name}</h1>
    <div class="cluster" style="--cluster-gap: var(--space-3);">
      <span class="text-sm text-muted">{data.event.date}</span>
      <span class="badge {data.event.status === 'open' ? 'badge-open' : 'badge-closed'}">{data.event.status}</span>
    </div>
    {#if data.event.description}
      <p class="mt-4" style="font-size: 0.875rem; color: var(--text-muted); max-width: 36rem; line-height: 1.8;">{data.event.description}</p>
    {/if}
  </div>
  <div class="shrink-0">
    {#if data.membership?.role === 'attendee'}
      <a href="/events/{data.event.id}/submit" class="btn btn-primary">submit project</a>
    {:else if !data.membership}
      <a href="/join" class="btn btn-secondary">join event</a>
    {/if}
  </div>
</div>

<div class="section-head mb-0">
  <span class="section-label">projects</span>
  <span class="text-sm text-muted">{data.projects.length}</span>
</div>

{#if data.projects.length === 0}
  <div class="empty">
    No submissions yet.
    {#if data.membership?.role === 'attendee'}
      <a href="/events/{data.event.id}/submit" style="color: var(--text); text-decoration: underline; text-underline-offset: 3px; margin-left: 4px;">Be first →</a>
    {/if}
  </div>
{:else}
  <div class="project-grid">
    {#each data.projects as project}
      <a href="/projects/{project.id}" class="project-card">
        <div>
          <div class="project-name">{project.name}</div>
          <p class="project-desc">{project.description}</p>
        </div>
        <div class="cluster" style="--cluster-gap: var(--space-2);">
          <span class="text-xs text-muted">{project.submitted_by_username}</span>
          <div style="flex: 1;"></div>
          {#if project.github_url}
            <span class="badge">gh</span>
          {/if}
          {#if project.demo_url}
            <span class="badge">demo</span>
          {/if}
        </div>
      </a>
    {/each}
  </div>
{/if}
