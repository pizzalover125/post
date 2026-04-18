<script lang="ts">
  import type { ActionData, PageData } from './$types'
  let { data, form }: { data: PageData; form: ActionData } = $props()
</script>

<svelte:head><title>manage — {data.event.name}</title></svelte:head>

<div class="page-head">
  <div>
    <p class="text-sm text-muted mb-2">
      <a href="/dashboard">dashboard</a> / <a href="/events/{data.event.id}">{data.event.name}</a> / manage
    </p>
    <h1 class="mb-3">{data.event.name}</h1>
    <div class="cluster" style="--cluster-gap: var(--space-3);">
      <span class="badge {data.event.status === 'open' ? 'badge-open' : 'badge-closed'}">{data.event.status}</span>
      <span class="text-sm text-muted">{data.event.date}</span>
    </div>
  </div>
  <a href="/events/{data.event.id}" class="nav-link text-sm shrink-0">view public page</a>
</div>

<div style="display: grid; grid-template-columns: 1fr 1fr; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; margin-bottom: var(--space-10);">
  <div style="padding: var(--space-6); border-right: 1px solid var(--border);">
    <p class="section-label mb-3">join code</p>
    <p class="join-code" data-testid="join-code">{data.event.join_code}</p>
  </div>
  <div style="padding: var(--space-6); display: flex; flex-direction: column; justify-content: space-between;">
    <p class="section-label mb-3">event status</p>
    {#if data.event.status === 'open'}
      <form method="POST" action="?/setStatus">
        <button type="submit" name="action" value="close" class="btn btn-danger" style="padding: var(--space-2) var(--space-4);">
          close event
        </button>
      </form>
    {:else}
      <form method="POST" action="?/setStatus">
        <button type="submit" name="action" value="open" class="btn btn-secondary" style="padding: var(--space-2) var(--space-4);">
          reopen event
        </button>
      </form>
    {/if}
  </div>
</div>

<div class="section-head">
  <span class="section-label">submissions</span>
  <span class="text-sm text-muted">{data.projects.length}</span>
</div>

{#if form?.error}
  <div class="alert alert-error mt-4 mb-2">{form.error}</div>
{/if}

{#if data.projects.length === 0}
  <div class="empty">No submissions yet.</div>
{:else}
  <div class="row-list">
    {#each data.projects as project}
      <div class="row">
        <div class="flex-1">
          <a href="/projects/{project.id}" class="row-title">{project.name}</a>
          <div class="row-meta">{project.submitted_by_username}</div>
        </div>
        <form method="POST" action="?/deleteProject" class="shrink-0">
          <input type="hidden" name="project_id" value={project.id} />
          <button
            type="submit"
            class="btn btn-danger"
            style="padding: var(--space-1) var(--space-3); font-size: 0.75rem;"
            onclick={(e) => { if (!confirm('Delete this project?')) e.preventDefault() }}
          >
            delete
          </button>
        </form>
      </div>
    {/each}
  </div>
{/if}
