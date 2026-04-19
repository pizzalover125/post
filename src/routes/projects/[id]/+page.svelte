<script lang="ts">
  import type { ActionData, PageData } from './$types'
  let { data, form }: { data: PageData; form: ActionData } = $props()

  function getVideoEmbed(url: string): string | null {
    const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/)
    if (yt) return `https://www.youtube.com/embed/${yt[1]}`
    const vimeo = url.match(/vimeo\.com\/(\d+)/)
    if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`
    return null
  }

  const embedUrl = $derived(getVideoEmbed(data.project.video_url))

  let editing = $state(false)
  let showDeleteModal = $state(false)
  let editName        = $state('')
  let editDescription = $state('')
  let editVideoUrl    = $state('')
  let editGithubUrl   = $state('')
  let editDemoUrl     = $state('')

  $effect(() => {
    editName        = data.project.name
    editDescription = data.project.description
    editVideoUrl    = data.project.video_url
    editGithubUrl   = data.project.github_url ?? ''
    editDemoUrl     = data.project.demo_url ?? ''
  })

  $effect(() => {
    if (form?.action === 'editProject' && (form as any).success) editing = false
  })

  let canEdit = $derived(data.isOwner && data.event?.status === 'submissions_open')
</script>

<svelte:head><title>{data.project.name} — post</title></svelte:head>

<p class="text-sm text-muted mb-8">
  <a href="/events/{data.event?.id}">{data.event?.name}</a>
  <span style="margin-inline: var(--space-2); color: var(--text-dim);">/</span>
  {data.project.name}
</p>

{#if !editing}

  {#if embedUrl}
    <div style="aspect-ratio: 16/9; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; margin-bottom: var(--space-10);">
      <iframe
        src={embedUrl}
        title="Demo video"
        frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
        style="width: 100%; height: 100%;"
      ></iframe>
    </div>
  {/if}

  <div style="display: grid; grid-template-columns: 1fr 18rem; gap: var(--space-12); align-items: start;">
    <div>
      <div class="between mb-6" style="align-items: flex-start;">
        <h1>{data.project.name}</h1>
        {#if canEdit}
          <div class="cluster shrink-0" style="--cluster-gap: var(--space-3); margin-top: var(--space-1);">
            <button type="button" class="btn btn-secondary" style="font-size: 0.8125rem;" onclick={() => editing = true}>edit</button>
            <button type="button" class="btn btn-danger" style="font-size: 0.8125rem;" onclick={() => showDeleteModal = true}>delete</button>
          </div>
        {/if}
      </div>
      <p style="font-size: 0.9375rem; color: var(--text-muted); line-height: 1.9; white-space: pre-wrap;">{data.project.description}</p>
    </div>

    <div style="border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden;">
      <div style="padding: var(--space-4) var(--space-5); border-bottom: 1px solid var(--border);">
        <p class="section-label mb-3">links</p>
        <div style="display: flex; flex-direction: column; gap: var(--space-3);">
          {#if !embedUrl}
            <a href={data.project.video_url} target="_blank" rel="noopener" class="text-sm" style="color: var(--text);">
              ↗ demo video
            </a>
          {/if}
          {#if data.project.github_url}
            <a href={data.project.github_url} target="_blank" rel="noopener" class="text-sm" style="color: var(--text);">
              ↗ github
            </a>
          {/if}
          {#if data.project.demo_url}
            <a href={data.project.demo_url} target="_blank" rel="noopener" class="text-sm" style="color: var(--text);">
              ↗ live demo
            </a>
          {/if}
        </div>
      </div>

      <div style="padding: var(--space-4) var(--space-5);">
        <p class="section-label mb-3">team</p>
        <div style="display: flex; flex-direction: column; gap: var(--space-2);">
          {#if data.submitter}
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span class="text-sm" style="color: var(--text);">{data.submitter.username}</span>
              <span class="badge">lead</span>
            </div>
          {/if}
          {#each data.teamMembers as member}
            {#if member.id !== data.project.submitted_by}
              <span class="text-sm text-muted">{member.username}</span>
            {/if}
          {/each}
        </div>
      </div>
    </div>
  </div>

{:else}

  <!-- ─── Edit form ─── -->
  <h1 class="mb-8">edit project</h1>

  {#if form?.action === 'editProject' && form?.error}
    <div class="alert alert-error mb-6">{(form as any).error}</div>
  {/if}

  <form method="POST" action="?/editProject" style="display: flex; flex-direction: column; gap: var(--space-5); max-width: 36rem;">
    <div class="field">
      <label for="edit-name" class="label">Name</label>
      <input id="edit-name" name="name" type="text" class="input" required bind:value={editName} />
    </div>
    <div class="field">
      <label for="edit-description" class="label">Description</label>
      <textarea id="edit-description" name="description" class="input" rows="6" bind:value={editDescription}></textarea>
    </div>
    <div class="field">
      <label for="edit-video" class="label">Demo video URL</label>
      <input id="edit-video" name="video_url" type="url" class="input" required bind:value={editVideoUrl} />
    </div>
    <div class="field">
      <label for="edit-github" class="label">GitHub URL <span class="text-muted">(optional)</span></label>
      <input id="edit-github" name="github_url" type="url" class="input" bind:value={editGithubUrl} />
    </div>
    <div class="field">
      <label for="edit-demo" class="label">Live demo URL <span class="text-muted">(optional)</span></label>
      <input id="edit-demo" name="demo_url" type="url" class="input" bind:value={editDemoUrl} />
    </div>
    <div class="cluster" style="--cluster-gap: var(--space-3);">
      <button type="submit" class="btn btn-primary">save changes</button>
      <button type="button" class="btn btn-secondary" onclick={() => editing = false}>cancel</button>
    </div>
  </form>

{/if}

{#if showDeleteModal}
  <div
    role="dialog"
    aria-modal="true"
    aria-labelledby="delete-modal-title"
    style="position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: var(--space-4);"
  >
    <div style="position: absolute; inset: 0; background: rgba(0,0,0,0.6);" onclick={() => showDeleteModal = false} aria-hidden="true"></div>
    <div style="position: relative; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: var(--space-8); max-width: 22rem; width: 100%;">
      <h2 id="delete-modal-title" style="font-size: 1rem; margin-bottom: var(--space-3);">Delete "{data.project.name}"?</h2>
      <p class="text-sm text-muted mb-6">This cannot be undone.</p>
      <div class="cluster" style="--cluster-gap: var(--space-3);">
        <form method="POST" action="?/deleteProject">
          <button type="submit" class="btn btn-danger">yes, delete</button>
        </form>
        <button type="button" class="btn btn-secondary" onclick={() => showDeleteModal = false}>cancel</button>
      </div>
    </div>
  </div>
{/if}
