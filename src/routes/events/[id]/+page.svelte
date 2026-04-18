<script lang="ts">
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
</script>

<svelte:head><title>{data.event.name} — HackSubmit</title></svelte:head>

<div class="mb-8">
  <div class="flex items-start justify-between">
    <div>
      <h1 class="text-3xl font-bold mb-2">{data.event.name}</h1>
      <p class="text-gray-500 text-sm mb-3">{data.event.date} · {data.event.status}</p>
      <p class="text-gray-700">{data.event.description}</p>
    </div>
    {#if data.membership?.role === 'attendee'}
      <a
        href="/events/{data.event.id}/submit"
        class="ml-4 bg-black text-white px-4 py-2 rounded text-sm font-medium hover:bg-gray-800 shrink-0"
      >
        Submit project
      </a>
    {:else if !data.membership}
      <a
        href="/join"
        class="ml-4 border px-4 py-2 rounded text-sm font-medium hover:bg-gray-50 shrink-0"
      >
        Join event
      </a>
    {/if}
  </div>
</div>

<h2 class="text-xl font-semibold mb-4">
  Projects ({data.projects.length})
</h2>

{#if data.projects.length === 0}
  <p class="text-gray-400">No projects submitted yet.</p>
{:else}
  <ul class="grid gap-4 sm:grid-cols-2">
    {#each data.projects as project}
      <li class="border rounded p-4">
        <a href="/projects/{project.id}" class="font-medium hover:underline">{project.name}</a>
        <p class="text-sm text-gray-500 mt-1 line-clamp-2">{project.description}</p>
        <div class="flex gap-3 mt-3">
          {#if project.github_url}
            <a href={project.github_url} target="_blank" rel="noopener" class="text-xs text-gray-500 hover:underline">GitHub</a>
          {/if}
          {#if project.demo_url}
            <a href={project.demo_url} target="_blank" rel="noopener" class="text-xs text-gray-500 hover:underline">Demo</a>
          {/if}
          <a href={project.video_url} target="_blank" rel="noopener" class="text-xs text-gray-500 hover:underline">Video</a>
        </div>
      </li>
    {/each}
  </ul>
{/if}
