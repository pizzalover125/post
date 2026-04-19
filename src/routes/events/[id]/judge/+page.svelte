<script lang="ts">
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()

  let scoredSet = $derived(new Set(data.scoredProjectIds))
  let allScored = $derived(data.projects.length > 0 && data.projects.every(p => scoredSet.has(p.id)))
</script>

<svelte:head><title>judge — {data.event.name}</title></svelte:head>

<div class="page-head">
  <div>
    <p class="text-sm text-muted mb-2">
      <a href="/events/{data.event.id}">{data.event.name}</a> / judge
    </p>
    <h1 class="mb-3">score projects</h1>
  </div>
</div>

{#if data.event.status !== 'judging_open'}
  <div class="alert" style="border: 1px solid var(--border); background: var(--surface);">
    {#if data.event.status === 'judging_closed'}
      Judging is closed. Scores have been submitted.
    {:else}
      Judging has not opened yet. Check back later.
    {/if}
  </div>
{:else}
  {#if data.categories.length === 0}
    <div class="alert" style="border: 1px solid var(--border); background: var(--surface);">
      The organizer hasn't set up scoring categories yet.
    </div>
  {:else}
    <div class="section-head mb-0">
      <span class="section-label">projects</span>
      <span class="text-sm text-muted">
        {data.scoredProjectIds.length}/{data.projects.length} scored
      </span>
    </div>

    {#if allScored}
      <div class="alert alert-success mt-4 mb-2">All projects scored. Thank you!</div>
    {/if}

    {#if data.projects.length === 0}
      <div class="empty">No submissions to score.</div>
    {:else}
      <div class="row-list">
        {#each data.projects as project}
          <div class="row">
            <div class="flex-1">
              <a href="/events/{data.event.id}/judge/{project.id}" class="row-title">{project.name}</a>
              <div class="row-meta">{project.submitted_by_username}</div>
            </div>
            <div class="shrink-0 cluster" style="--cluster-gap: var(--space-3);">
              {#if scoredSet.has(project.id)}
                <span class="text-sm" style="color: var(--success);">✓ scored</span>
              {:else}
                <a href="/events/{data.event.id}/judge/{project.id}" class="btn btn-secondary" style="padding: var(--space-1) var(--space-3); font-size: 0.8125rem;">score</a>
              {/if}
            </div>
          </div>
        {/each}
      </div>
    {/if}
  {/if}
{/if}
