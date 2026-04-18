<script lang="ts">
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
</script>

<svelte:head><title>{data.project.name} — HackSubmit</title></svelte:head>

<div class="mb-2">
  <a href="/events/{data.event?.id}" class="text-sm text-gray-500 hover:underline">
    ← {data.event?.name}
  </a>
</div>

<h1 class="text-3xl font-bold mb-3">{data.project.name}</h1>

<div class="flex gap-3 mb-6">
  <a
    href={data.project.video_url}
    target="_blank"
    rel="noopener"
    class="bg-black text-white px-4 py-2 rounded text-sm font-medium hover:bg-gray-800"
  >
    Watch demo
  </a>
  {#if data.project.github_url}
    <a
      href={data.project.github_url}
      target="_blank"
      rel="noopener"
      class="border px-4 py-2 rounded text-sm font-medium hover:bg-gray-50"
    >
      GitHub
    </a>
  {/if}
  {#if data.project.demo_url}
    <a
      href={data.project.demo_url}
      target="_blank"
      rel="noopener"
      class="border px-4 py-2 rounded text-sm font-medium hover:bg-gray-50"
    >
      Live demo
    </a>
  {/if}
</div>

<p class="text-gray-700 whitespace-pre-wrap mb-8">{data.project.description}</p>

<section>
  <h2 class="text-lg font-semibold mb-3">Team</h2>
  <ul class="flex flex-wrap gap-2">
    {#if data.submitter}
      <li class="text-sm border rounded px-3 py-1">{data.submitter.username} <span class="text-gray-400">(lead)</span></li>
    {/if}
    {#each data.teamMembers as member}
      {#if member.id !== data.project.submitted_by}
        <li class="text-sm border rounded px-3 py-1">{member.username}</li>
      {/if}
    {/each}
  </ul>
</section>
