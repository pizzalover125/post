<script lang="ts">
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()

  const STATUS_LABEL: Record<string, string> = {
    submissions_open:   'open',
    submissions_closed: 'submissions closed',
    judging_open:       'judging',
    judging_closed:     'closed',
  }
  function statusLabel(s: string) { return STATUS_LABEL[s] ?? s }
  function isActive(s: string) { return s === 'submissions_open' || s === 'judging_open' }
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
              <span class="badge {isActive(event.status) ? 'badge-open' : 'badge-closed'}" style="margin-left: var(--space-2);">{statusLabel(event.status)}</span>
            </div>
          </div>
          <div class="cluster shrink-0" style="--cluster-gap: var(--space-3);">
            <a href="/events/{event.id}" class="nav-link text-sm">view</a>
            <a href="/events/{event.id}/manage" class="btn btn-secondary">manage</a>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</section>

<section class="mb-12">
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
              <span class="badge {isActive(event.status) ? 'badge-open' : 'badge-closed'}" style="margin-left: var(--space-2);">{statusLabel(event.status)}</span>
            </div>
          </div>
          <div class="cluster shrink-0" style="--cluster-gap: var(--space-3);">
            <a href="/events/{event.id}" class="nav-link text-sm">view</a>
            {#if event.status === 'submissions_open'}
              <a href="/events/{event.id}/submit" class="btn btn-secondary">submit</a>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  {/if}
</section>

{#if data.events.asJudge.length > 0}
  <section>
    <div class="section-head">
      <span class="section-label">judging</span>
      <span class="text-sm text-muted">{data.events.asJudge.length}</span>
    </div>
    <div class="row-list">
      {#each data.events.asJudge as event}
        <div class="row">
          <div class="flex-1">
            <a href="/events/{event.id}" class="row-title">{event.name}</a>
            <div class="row-meta">
              {event.date}
              <span class="badge {isActive(event.status) ? 'badge-open' : 'badge-closed'}" style="margin-left: var(--space-2);">{statusLabel(event.status)}</span>
            </div>
          </div>
          <div class="cluster shrink-0" style="--cluster-gap: var(--space-3);">
            <a href="/events/{event.id}" class="nav-link text-sm">view</a>
            {#if event.status === 'judging_open'}
              <a href="/events/{event.id}/judge" class="btn btn-secondary">score projects</a>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  </section>
{/if}
