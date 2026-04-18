<script lang="ts">
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
</script>

<svelte:head><title>Dashboard — Post</title></svelte:head>

<div class="page-header">
  <h1>Dashboard</h1>
  <a href="/events/new" class="btn btn-primary">Create event</a>
</div>

<section class="mb-12">
  <h2 class="section-title">Organizing</h2>
  {#if data.events.asOrganizer.length === 0}
    <div class="empty-state">
      No events yet. <a href="/events/new" style="color: var(--accent);">Create one →</a>
    </div>
  {:else}
    <div class="stack">
      {#each data.events.asOrganizer as event}
        <div class="link-card">
          <div>
            <p class="font-bold">{event.name}</p>
            <p class="text-sm text-muted mt-1">
              {event.date} · <span class="badge {event.status === 'open' ? 'badge-success' : ''}">{event.status}</span>
            </p>
          </div>
          <div class="cluster">
            <a href="/events/{event.id}" class="text-sm text-muted">View</a>
            <a href="/events/{event.id}/manage" class="btn btn-secondary">Manage</a>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</section>

<section>
  <h2 class="section-title">Attending</h2>
  {#if data.events.asAttendee.length === 0}
    <div class="empty-state">
      Not in any events yet. <a href="/join" style="color: var(--accent);">Join one →</a>
    </div>
  {:else}
    <div class="stack">
      {#each data.events.asAttendee as event}
        <div class="link-card">
          <div>
            <p class="font-bold">{event.name}</p>
            <p class="text-sm text-muted mt-1">
              {event.date} · <span class="badge {event.status === 'open' ? 'badge-success' : ''}">{event.status}</span>
            </p>
          </div>
          <div class="cluster">
            <a href="/events/{event.id}" class="text-sm text-muted">View</a>
            {#if event.status === 'open'}
              <a href="/events/{event.id}/submit" class="btn btn-secondary">Submit project</a>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  {/if}
</section>
