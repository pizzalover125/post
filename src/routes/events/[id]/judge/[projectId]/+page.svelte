<script lang="ts">
  import type { ActionData, PageData } from './$types'
  let { data, form }: { data: PageData; form: ActionData } = $props()

  let existingScores = $derived(
    Object.fromEntries(data.projectScores.map((s) => [s.category_id, s.score]))
  )
</script>

<svelte:head><title>score — {data.project.name}</title></svelte:head>

<div class="page-head">
  <div>
    <p class="text-sm text-muted mb-2">
      <a href="/events/{data.event.id}/judge">← back to projects</a>
    </p>
    <h1 class="mb-3">{data.project.name}</h1>
  </div>
</div>

<div style="border: 1px solid var(--border); border-radius: var(--radius); padding: var(--space-6); margin-bottom: var(--space-8);">
  {#if data.project.description}
    <p class="text-sm mb-4" style="color: var(--text-muted); line-height: 1.7;">{data.project.description}</p>
  {/if}
  <div class="cluster" style="--cluster-gap: var(--space-4);">
    <a href={data.project.video_url} target="_blank" rel="noopener" class="btn btn-secondary" style="font-size: 0.8125rem;">watch video</a>
    {#if data.project.github_url}
      <a href={data.project.github_url} target="_blank" rel="noopener" class="nav-link text-sm">github</a>
    {/if}
    {#if data.project.demo_url}
      <a href={data.project.demo_url} target="_blank" rel="noopener" class="nav-link text-sm">demo</a>
    {/if}
  </div>
</div>

{#if data.event.status !== 'judging_open'}
  <div class="alert" style="border: 1px solid var(--border); background: var(--surface);">
    Judging is not currently open.
  </div>
{:else if data.categories.length === 0}
  <div class="alert" style="border: 1px solid var(--border); background: var(--surface);">
    No scoring categories defined.
  </div>
{:else}
  {#if form?.error}
    <div class="alert alert-error mb-6">{form.error}</div>
  {/if}

  <form method="POST" action="?/score">
    <div class="section-head mb-0" style="margin-bottom: var(--space-6);">
      <span class="section-label">scores</span>
    </div>

    <div style="display: flex; flex-direction: column; gap: var(--space-6); margin-bottom: var(--space-8);">
      {#each data.categories as cat}
        <div>
          <p class="label mb-3">{cat.name}</p>
          <div class="cluster" style="--cluster-gap: var(--space-3);">
            {#each [1, 2, 3, 4, 5] as n}
              <label style="display: flex; flex-direction: column; align-items: center; gap: var(--space-1); cursor: pointer;">
                <input
                  type="radio"
                  name="score_{cat.id}"
                  value={n}
                  checked={existingScores[cat.id] === n}
                  required
                  style="accent-color: #fff; width: 1.125rem; height: 1.125rem;"
                />
                <span class="text-xs text-muted">{n}</span>
              </label>
            {/each}
          </div>
        </div>
      {/each}
    </div>

    <button type="submit" class="btn btn-primary">save scores</button>
  </form>
{/if}
