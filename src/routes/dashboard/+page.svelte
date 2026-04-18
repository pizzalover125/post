<script lang="ts">
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
</script>

<svelte:head><title>dashboard — post</title></svelte:head>

<div class="page-head">
  <h1>dashboard</h1>
  <a href="/events/new" class="btn btn-primary">new event</a>
</div>

<section class="mb-12">
  <div class="section-head">
    <span class="section-label">organizing</span>
    <span class="text-sm text-muted">{data.events.asOrganizer.length}</span>
  </div>
  {#if data.events.asOrganizer.length === 0}
    <div class="empty">
      No events yet. <a href="/events/new" style="color: var(--text); text-decoration: underline; text-underline-offset: 3px;">Create one →</a>
    </div>
  {:else}
    <div class="row-list">
      {#each data.events.asOrganizer as event}
        <div class="row">
          <div class="flex-1">
            <a href="/events/{event.id}" class="row-title">{event.name}</a>
            <div class="row-meta">
              {event.date}
              <span class="badge {event.status === 'open' ? 'badge-open' : 'badge-closed'}" style="margin-left: var(--space-2);">{event.status}</span>
            </div>
          </div>
          <div class="cluster shrink-0" style="--cluster-gap: var(--space-3);">
            <a href="/events/{event.id}"        class="nav-link text-sm">view</a>
            <a href="/events/{event.id}/manage" class="btn btn-secondary">manage</a>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</section>

<section>
  <div class="section-head">
    <span class="section-label">attending</span>
    <span class="text-sm text-muted">{data.events.asAttendee.length}</span>
  </div>
  {#if data.events.asAttendee.length === 0}
    <div class="empty">
      Not in any events yet. <a href="/join" style="color: var(--text); text-decoration: underline; text-underline-offset: 3px;">Join one →</a>
    </div>
  {:else}
    <div class="row-list">
      {#each data.events.asAttendee as event}
        <div class="row">
          <div class="flex-1">
            <a href="/events/{event.id}" class="row-title">{event.name}</a>
            <div class="row-meta">
              {event.date}
              <span class="badge {event.status === 'open' ? 'badge-open' : 'badge-closed'}" style="margin-left: var(--space-2);">{event.status}</span>
            </div>
          </div>
          <div class="cluster shrink-0" style="--cluster-gap: var(--space-3);">
            <a href="/events/{event.id}" class="nav-link text-sm">view</a>
            {#if event.status === 'open'}
              <a href="/events/{event.id}/submit" class="btn btn-secondary">submit</a>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  {/if}
</section>
