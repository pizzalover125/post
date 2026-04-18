<script lang="ts">
  import type { ActionData, PageData } from './$types'

  let { data, form }: { data: PageData; form: ActionData } = $props()
</script>

<svelte:head><title>Manage — {data.event.name}</title></svelte:head>

<div class="flex items-start justify-between mb-6">
  <div>
    <h1 class="text-2xl font-bold">{data.event.name}</h1>
    <p class="text-sm text-gray-500 mt-1">{data.event.date}</p>
  </div>
  <a href="/events/{data.event.id}" class="text-sm text-gray-500 hover:underline">View public page</a>
</div>

<div class="border rounded p-4 mb-6 flex items-center justify-between">
  <div>
    <p class="text-sm text-gray-500 mb-1">Join code</p>
    <p class="font-mono text-xl font-bold tracking-widest" data-testid="join-code">
      {data.event.join_code}
    </p>
  </div>
  <div class="text-right">
    <p class="text-sm text-gray-500 mb-1">Status</p>
    <span class="text-sm font-medium {data.event.status === 'open' ? 'text-green-600' : 'text-red-600'}">
      {data.event.status === 'open' ? 'Event open' : 'Event closed'}
    </span>
  </div>
</div>

<div class="flex gap-2 mb-8">
  {#if data.event.status === 'open'}
    <form method="POST" action="?/setStatus">
      <button
        type="submit"
        name="action"
        value="close"
        class="border rounded px-4 py-2 text-sm font-medium text-red-600 border-red-200 hover:bg-red-50"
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
        class="border rounded px-4 py-2 text-sm font-medium text-green-600 border-green-200 hover:bg-green-50"
      >
        Reopen event
      </button>
    </form>
  {/if}
</div>

<h2 class="text-lg font-semibold mb-4">Submissions ({data.projects.length})</h2>

{#if form?.error}
  <p class="text-red-600 text-sm mb-4">{form.error}</p>
{/if}

{#if data.projects.length === 0}
  <p class="text-gray-400 text-sm">No submissions yet.</p>
{:else}
  <ul class="space-y-3">
    {#each data.projects as project}
      <li class="border rounded p-4 flex items-center justify-between">
        <div>
          <a href="/projects/{project.id}" class="font-medium hover:underline">{project.name}</a>
          <p class="text-sm text-gray-500 mt-0.5 line-clamp-1">{project.description}</p>
        </div>
        <form method="POST" action="?/deleteProject" class="ml-4">
          <input type="hidden" name="project_id" value={project.id} />
          <button
            type="submit"
            class="text-sm text-red-500 hover:underline"
            onclick={(e) => { if (!confirm('Delete this project?')) e.preventDefault() }}
          >
            Delete
          </button>
        </form>
      </li>
    {/each}
  </ul>
{/if}
