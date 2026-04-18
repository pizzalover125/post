<script lang="ts">
  import type { ActionData, PageData } from './$types'

  let { data, form }: { data: PageData; form: ActionData } = $props()
</script>

<svelte:head><title>Manage — {data.event.name}</title></svelte:head>

<div class="between mb-6">
  <div>
    <h1>{data.event.name}</h1>
    <p class="text-sm text-muted mt-1">{data.event.date}</p>
  </div>
  <a href="/events/{data.event.id}" class="text-sm text-muted">View public page</a>
</div>

<div class="card between mb-6" style="padding: var(--space-4);">
  <div>
    <p class="text-sm text-muted mb-1">Join code</p>
    <p class="font-mono text-xl font-bold" style="letter-spacing: 0.1em;" data-testid="join-code">
      {data.event.join_code}
    </p>
  </div>
  <div style="text-align: right;">
    <p class="text-sm text-muted mb-1">Status</p>
    <span class="badge {data.event.status === 'open' ? 'badge-success' : ''}">
      {data.event.status === 'open' ? 'Event open' : 'Event closed'}
    </span>
  </div>
</div>

<div class="cluster mb-8">
  {#if data.event.status === 'open'}
    <form method="POST" action="?/setStatus">
      <button
        type="submit"
        name="action"
        value="close"
        class="btn btn-danger"
      >
        Close event
      </button>
    </form>
  {:else}
    <form method="POST" action="?/setStatus">
      <button
        type="submit"
        name="action"
        value="open"
        class="btn btn-secondary"
      >
        Re-open event
      </button>
    </form>
  {/if}
</div>

<section>
  <h2 class="mb-4">Submissions ({data.projects.length})</h2>
  {#if data.projects.length === 0}
    <p class="text-muted text-sm">No submissions yet.</p>
  {:else}
    <div class="stack">
      {#each data.projects as project}
        <div class="card between" style="padding: var(--space-4);">
          <div>
            <p class="font-bold">{project.name}</p>
            <p class="text-sm text-muted">{project.submitted_by_username}</p>
          </div>
          <form method="POST" action="?/deleteProject">
            <input type="hidden" name="project_id" value={project.id} />
            <button type="submit" class="btn btn-ghost btn-danger" style="padding: var(--space-1) var(--space-2);">
              Delete
            </button>
          </form>
        </div>
      {/each}
    </div>
  {/if}
</section>
