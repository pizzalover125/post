<script lang="ts">
  import { marked } from 'marked'
  import type { ActionData, PageData } from './$types'

  let { data, form }: { data: PageData; form: ActionData } = $props()

  let showDeleteModal = $state(false)
  let editName = $state('')
  let editDescription = $state('')
  let editDate = $state('')
  let showPreview = $state(false)
  $effect(() => {
    editName = data.event.name
    editDescription = data.event.description
    editDate = data.event.date
  })
  let previewHtml = $derived(editDescription ? marked(editDescription) as string : '')

  const STATUS_LABEL: Record<string, string> = {
    submissions_open:   'submissions open',
    submissions_closed: 'submissions closed',
    judging_open:       'judging open',
    judging_closed:     'judging closed',
  }
  let statusLabel = $derived(STATUS_LABEL[data.event.status] ?? data.event.status)
  let isActive = $derived(data.event.status === 'submissions_open' || data.event.status === 'judging_open')
</script>

<svelte:head><title>manage — {data.event.name}</title></svelte:head>

<div class="page-head">
  <div>
    <p class="text-sm text-muted mb-2">
      <a href="/dashboard">dashboard</a> / <a href="/events/{data.event.id}">{data.event.name}</a> / manage
    </p>
    <h1 class="mb-3">{data.event.name}</h1>
    <div class="cluster" style="--cluster-gap: var(--space-3);">
      <span class="badge {isActive ? 'badge-open' : 'badge-closed'}">{statusLabel}</span>
      <span class="text-sm text-muted">{data.event.date}</span>
    </div>
  </div>
  <a href="/events/{data.event.id}" class="nav-link text-sm shrink-0">view public page</a>
</div>

<!-- ─── Status + Join Code ─────────────────────────────────────────────────── -->
<div style="display: grid; grid-template-columns: 1fr 1fr; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; margin-bottom: var(--space-10);">
  <div style="padding: var(--space-6); border-right: 1px solid var(--border);">
    <p class="section-label mb-3">join code</p>
    <p class="join-code" data-testid="join-code">{data.event.join_code}</p>
  </div>
  <div style="padding: var(--space-6);">
    <p class="section-label mb-3">lifecycle</p>
    <div class="cluster" style="--cluster-gap: var(--space-3); flex-wrap: wrap;">
      {#if data.event.status === 'submissions_open'}
        <form method="POST" action="?/setStatus">
          <button type="submit" name="target" value="submissions_closed" class="btn btn-danger">
            close submissions
          </button>
        </form>
      {/if}
      {#if data.event.status === 'submissions_closed'}
        <form method="POST" action="?/setStatus">
          <button type="submit" name="target" value="submissions_open" class="btn btn-secondary">
            reopen submissions
          </button>
        </form>
        <form method="POST" action="?/setStatus">
          <button type="submit" name="target" value="judging_open" class="btn btn-primary">
            open judging
          </button>
        </form>
      {/if}
      {#if data.event.status === 'judging_open'}
        <form method="POST" action="?/setStatus">
          <button type="submit" name="target" value="judging_closed" class="btn btn-danger">
            close judging
          </button>
        </form>
      {/if}
      {#if data.event.status === 'judging_closed'}
        <span class="text-sm text-muted">Event complete.</span>
      {/if}
    </div>
    {#if form?.action === 'setStatus' && form?.error}
      <p class="text-sm text-error mt-3">{(form as any).error}</p>
    {/if}
  </div>
</div>

<!-- ─── Results (judging_closed only) ─────────────────────────────────────── -->
{#if data.event.status === 'judging_closed' && data.results.length > 0}
  <div class="section-head" style="margin-bottom: var(--space-6);">
    <span class="section-label">results</span>
  </div>

  <div style="border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; margin-bottom: var(--space-10);">
    {#each data.results.slice(0, 3) as result, i}
      <div style="
        display: flex;
        align-items: center;
        gap: var(--space-4);
        padding: var(--space-5) var(--space-6);
        border-bottom: 1px solid var(--border);
        background: {i === 0 ? 'rgba(255,255,255,0.04)' : 'transparent'};
      ">
        <span class="text-display font-bold" style="font-size: 1.5rem; min-width: 2rem; color: {i === 0 ? '#fff' : 'var(--text-muted)'};">{i + 1}</span>
        <div class="flex-1">
          <a href="/projects/{result.projectId}" class="row-title">{result.projectName}</a>
        </div>
        <span class="text-mono text-sm" style="color: var(--text-muted);">{result.avg.toFixed(2)}</span>
      </div>
    {/each}

    {#if data.results.length > 3}
      <div style="padding: var(--space-3) var(--space-6);">
        <p class="section-label mb-3" style="padding-top: var(--space-2);">all ranked</p>
        {#each data.results.slice(3) as result, i}
          <div class="between" style="padding: var(--space-2) 0; border-bottom: 1px solid var(--border);">
            <div class="cluster" style="--cluster-gap: var(--space-3);">
              <span class="text-muted text-sm" style="min-width: 1.5rem;">{i + 4}</span>
              <a href="/projects/{result.projectId}" class="text-sm">{result.projectName}</a>
            </div>
            <span class="text-mono text-xs text-muted">{result.avg.toFixed(2)}</span>
          </div>
        {/each}
      </div>
    {/if}
  </div>
{/if}

<!-- ─── Scoring Categories ─────────────────────────────────────────────────── -->
<div class="section-head" style="margin-bottom: var(--space-6);">
  <span class="section-label">scoring categories</span>
  <span class="text-sm text-muted">{data.categories.length}</span>
</div>

{#if form?.action === 'addCategory' && form?.error}
  <div class="alert alert-error mb-4">{(form as any).error}</div>
{/if}

{#if data.categories.length === 0}
  <p class="text-sm text-muted mb-4">No categories yet. Add at least one before opening judging.</p>
{:else}
  <div class="row-list mb-6">
    {#each data.categories as cat, i}
      <div class="row">
        <span class="flex-1 text-sm">{cat.name}</span>
        <div class="cluster shrink-0" style="--cluster-gap: var(--space-2);">
          {#if i > 0}
            <form method="POST" action="?/moveCategory">
              <input type="hidden" name="category_id" value={cat.id} />
              <button type="submit" name="direction" value="up" class="btn btn-ghost" style="padding: 2px var(--space-2); font-size: 0.75rem;">↑</button>
            </form>
          {/if}
          {#if i < data.categories.length - 1}
            <form method="POST" action="?/moveCategory">
              <input type="hidden" name="category_id" value={cat.id} />
              <button type="submit" name="direction" value="down" class="btn btn-ghost" style="padding: 2px var(--space-2); font-size: 0.75rem;">↓</button>
            </form>
          {/if}
          <form method="POST" action="?/deleteCategory">
            <input type="hidden" name="category_id" value={cat.id} />
            <button
              type="submit"
              class="btn btn-danger"
              style="padding: 2px var(--space-3); font-size: 0.75rem;"
              onclick={(e) => { if (!confirm('Delete this category? All scores for it will be deleted.')) e.preventDefault() }}
            >remove</button>
          </form>
        </div>
      </div>
    {/each}
  </div>
{/if}

{#if data.event.status === 'submissions_open' || data.event.status === 'submissions_closed'}
  <form method="POST" action="?/addCategory" style="display: flex; gap: var(--space-3); margin-bottom: var(--space-12);">
    <input name="name" type="text" class="input" placeholder="e.g. Innovation" required style="max-width: 20rem;" />
    <button type="submit" class="btn btn-secondary shrink-0">add category</button>
  </form>
{/if}

<!-- ─── Judges ─────────────────────────────────────────────────────────────── -->
<div class="section-head" style="margin-bottom: var(--space-6);">
  <span class="section-label">judges</span>
  <span class="text-sm text-muted">{data.judges.length}</span>
</div>

{#if form?.action === 'addJudge' && form?.error}
  <div class="alert alert-error mb-4">{(form as any).error}</div>
{/if}
{#if form?.action === 'addJudge' && form?.success}
  <div class="alert alert-success mb-4">{(form as any).message}</div>
{/if}

{#if data.judges.length > 0}
  <div class="row-list mb-4">
    {#each data.judges as judge}
      <div class="row">
        <div class="flex-1">
          <span class="row-title">{judge.username}</span>
        </div>
        <form method="POST" action="?/removeJudge" class="shrink-0">
          <input type="hidden" name="user_id" value={judge.id} />
          <button type="submit" class="btn btn-danger" style="padding: 2px var(--space-3); font-size: 0.75rem;">remove</button>
        </form>
      </div>
    {/each}
  </div>
{/if}

{#if data.pendingInvites.length > 0}
  <div class="row-list mb-4">
    {#each data.pendingInvites as invite}
      <div class="row">
        <div class="flex-1">
          <span class="text-sm text-muted">{invite.email}</span>
          <span class="badge" style="margin-left: var(--space-2);">pending</span>
        </div>
        <form method="POST" action="?/cancelInvite" class="shrink-0">
          <input type="hidden" name="email" value={invite.email} />
          <button type="submit" class="btn-link text-sm">cancel</button>
        </form>
      </div>
    {/each}
  </div>
{/if}

{#if data.judges.length === 0 && data.pendingInvites.length === 0}
  <p class="text-sm text-muted mb-4">No judges yet.</p>
{/if}

<form method="POST" action="?/addJudge" style="display: flex; gap: var(--space-3); margin-bottom: var(--space-12);">
  <input name="email" type="email" class="input" placeholder="judge@example.com" required style="max-width: 20rem;" />
  <button type="submit" class="btn btn-secondary shrink-0">add judge</button>
</form>

<!-- ─── Edit Event Details ─────────────────────────────────────────────────── -->
<div class="section-head" style="margin-bottom: var(--space-6);">
  <span class="section-label">event details</span>
</div>

{#if form?.action === 'editEvent' && form?.error}
  <div class="alert alert-error mb-6">{(form as any).error}</div>
{/if}
{#if form?.action === 'editEvent' && form?.success}
  <div class="alert alert-success mb-6">Event updated.</div>
{/if}

<form method="POST" action="?/editEvent" style="display: flex; flex-direction: column; gap: var(--space-5); margin-bottom: var(--space-12);">
  <div class="field">
    <label for="edit-name" class="label">Name</label>
    <input id="edit-name" name="name" type="text" class="input" required bind:value={editName} />
  </div>
  <div class="field">
    <label for="edit-date" class="label">Date</label>
    <input id="edit-date" name="date" type="text" class="input" required bind:value={editDate} placeholder="e.g. April 20, 2026" />
  </div>
  <div class="field">
    <div class="between mb-2" style="align-items: flex-end;">
      <label for="edit-description" class="label" style="margin-bottom: 0;">Description</label>
      <button type="button" class="btn-link text-xs" onclick={() => showPreview = !showPreview}>
        {showPreview ? 'edit' : 'preview'}
      </button>
    </div>
    {#if showPreview}
      <div class="md-preview">
        {#if previewHtml}{@html previewHtml}{:else}<span style="color: var(--text-dim); font-style: italic;">Nothing to preview.</span>{/if}
      </div>
    {:else}
      <textarea id="edit-description" name="description" class="input" rows="8" bind:value={editDescription} placeholder="Supports **markdown**"></textarea>
    {/if}
    <p class="field-hint">Markdown supported.</p>
  </div>
  <div><button type="submit" class="btn btn-primary">save changes</button></div>
</form>

<!-- ─── Danger Zone ────────────────────────────────────────────────────────── -->
<div class="section-head" style="margin-bottom: var(--space-6); margin-top: var(--space-4);">
  <span class="section-label" style="color: var(--error);">danger zone</span>
</div>

<div style="border: 1px solid var(--error); border-radius: var(--radius); padding: var(--space-6); margin-bottom: var(--space-12);">
  <p class="text-sm mb-1" style="font-weight: 500;">Delete this event</p>
  <p class="text-sm text-muted mb-5">Permanently deletes the event, all submissions, scores, and judging data.</p>
  {#if form?.action === 'deleteEvent' && form?.error}
    <div class="alert alert-error mb-4">{(form as any).error}</div>
  {/if}
  <button type="button" class="btn btn-danger" onclick={() => showDeleteModal = true}>delete event</button>
</div>

{#if showDeleteModal}
  <div
    role="dialog"
    aria-modal="true"
    aria-labelledby="delete-modal-title"
    style="position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: var(--space-4);"
  >
    <div
      style="position: absolute; inset: 0; background: rgba(0,0,0,0.6);"
      onclick={() => showDeleteModal = false}
      aria-hidden="true"
    ></div>
    <div style="position: relative; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: var(--space-8); max-width: 22rem; width: 100%;">
      <h2 id="delete-modal-title" style="font-size: 1rem; margin-bottom: var(--space-3);">Delete "{data.event.name}"?</h2>
      <p class="text-sm text-muted mb-6">This cannot be undone. All submissions, scores, and judging data will be permanently deleted.</p>
      <div class="cluster" style="--cluster-gap: var(--space-3);">
        <form method="POST" action="?/deleteEvent">
          <button type="submit" class="btn btn-danger">yes, delete</button>
        </form>
        <button type="button" class="btn btn-secondary" onclick={() => showDeleteModal = false}>cancel</button>
      </div>
    </div>
  </div>
{/if}

<!-- ─── Submissions ────────────────────────────────────────────────────────── -->
<div class="section-head">
  <span class="section-label">submissions</span>
  <span class="text-sm text-muted">{data.projects.length}</span>
</div>

{#if form?.action === 'deleteProject' && form?.error}
  <div class="alert alert-error mt-4 mb-2">{(form as any).error}</div>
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
          >delete</button>
        </form>
      </div>
    {/each}
  </div>
{/if}
