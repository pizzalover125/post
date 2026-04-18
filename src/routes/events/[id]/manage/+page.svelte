<script lang="ts">
  import { marked } from 'marked'
  import type { ActionData, PageData } from './$types'

  let { data, form }: { data: PageData; form: ActionData } = $props()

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

<!-- Edit Event Details -->
<div class="section-head" style="margin-bottom: var(--space-6);">
  <span class="section-label">event details</span>
</div>

{#if form?.action === 'editEvent' && form?.error}
  <div class="alert alert-error mb-6">{form.error}</div>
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
      <button
        type="button"
        class="btn-link text-xs"
        onclick={() => showPreview = !showPreview}
      >{showPreview ? 'edit' : 'preview'}</button>
    </div>

    {#if showPreview}
      <div class="md-preview">
        {#if previewHtml}
          {@html previewHtml}
        {:else}
          <span style="color: var(--text-dim); font-style: italic;">Nothing to preview.</span>
        {/if}
      </div>
    {:else}
      <textarea
        id="edit-description"
        name="description"
        class="input"
        rows="8"
        bind:value={editDescription}
        placeholder="Supports **markdown**"
      ></textarea>
    {/if}
    <p class="field-hint">Markdown supported — **bold**, *italic*, `code`, [links](url), etc.</p>
  </div>

  <div>
    <button type="submit" class="btn btn-primary">save changes</button>
  </div>
</form>

<!-- Submissions -->
<div class="section-head">
  <span class="section-label">submissions</span>
  <span class="text-sm text-muted">{data.projects.length}</span>
</div>

{#if form?.action !== 'editEvent' && form?.error}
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
