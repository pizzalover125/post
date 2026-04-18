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

<svelte:head><title>{data.project.name} — post</title></svelte:head>

<p class="text-sm text-muted mb-8">
  <a href="/events/{data.event?.id}">{data.event?.name}</a>
  <span style="margin-inline: var(--space-2); color: var(--text-dim);">/</span>
  {data.project.name}
</p>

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
    <h1 class="mb-6">{data.project.name}</h1>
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
