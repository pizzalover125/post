<script lang="ts">
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()

  function getVideoEmbed(url: string): string | null {
    const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/)
    if (yt) return `https://www.youtube.com/embed/${yt[1]}`
    const vimeo = url.match(/vimeo\.com\/(\d+)/)
    if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`
    return null
  }

  const embedUrl = $derived(getVideoEmbed(data.project.video_url))
</script>

<svelte:head><title>{data.project.name} — Post</title></svelte:head>

<div class="mb-2">
  <a href="/events/{data.event?.id}" class="text-sm text-muted">← {data.event?.name}</a>
</div>

<div style="display: grid; grid-template-columns: 1fr; gap: var(--space-8); margin-top: var(--space-6);">
  <!-- Video embed or link -->
  {#if embedUrl}
    <div style="aspect-ratio: 16/9; border-radius: var(--radius-lg); overflow: hidden; background: var(--text);">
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

  <div>
    <h1 class="mb-4">{data.project.name}</h1>

    <div class="cluster mb-6">
      {#if !embedUrl}
        <a href={data.project.video_url} target="_blank" rel="noopener" class="btn btn-primary">Watch demo</a>
      {/if}
      {#if data.project.github_url}
        <a href={data.project.github_url} target="_blank" rel="noopener" class="btn btn-secondary">
          GitHub
        </a>
      {/if}
      {#if data.project.demo_url}
        <a href={data.project.demo_url} target="_blank" rel="noopener" class="btn btn-secondary">
          Live demo ↗
        </a>
      {/if}
    </div>

    <p class="text-muted mb-8" style="white-space: pre-wrap; line-height: 1.8;">{data.project.description}</p>

    <div class="card" style="padding: var(--space-4) var(--space-6);">
      <h2 class="mb-4" style="font-size: var(--text-base);">Team</h2>
      <div class="cluster">
        {#if data.submitter}
          <span class="badge badge-success">{data.submitter.username} <span style="margin-left: var(--space-1); opacity: 0.7;">lead</span></span>
        {/if}
        {#each data.teamMembers as member}
          {#if member.id !== data.project.submitted_by}
            <span class="badge">{member.username}</span>
          {/if}
        {/each}
      </div>
    </div>
  </div>
</div>
