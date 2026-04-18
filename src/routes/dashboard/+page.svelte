<script lang="ts">
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
</script>

<svelte:head><title>Dashboard — HackSubmit</title></svelte:head>

<div class="flex items-center justify-between mb-8">
  <h1 class="text-2xl font-bold">Dashboard</h1>
  <a
    href="/events/new"
    class="bg-black text-white px-4 py-2 rounded text-sm font-medium hover:bg-gray-800"
  >
    Create event
  </a>
</div>

<section class="mb-8">
  <h2 class="text-lg font-semibold mb-4">Your events as organizer</h2>
  {#if data.events.asOrganizer.length === 0}
    <p class="text-gray-400 text-sm">No events yet. <a href="/events/new" class="underline">Create one.</a></p>
  {:else}
    <ul class="space-y-2">
      {#each data.events.asOrganizer as event}
        <li class="border rounded p-4 flex items-center justify-between">
          <div>
            <a href="/events/{event.id}" class="font-medium hover:underline">{event.name}</a>
            <p class="text-sm text-gray-500">{event.date} · {event.status}</p>
          </div>
          <a href="/events/{event.id}/manage" class="text-sm text-gray-500 hover:underline">Manage</a>
        </li>
      {/each}
    </ul>
  {/if}
</section>

<section>
  <h2 class="text-lg font-semibold mb-4">Your events as attendee</h2>
  {#if data.events.asAttendee.length === 0}
    <p class="text-gray-400 text-sm">Not in any events yet. <a href="/join" class="underline">Join one.</a></p>
  {:else}
    <ul class="space-y-2">
      {#each data.events.asAttendee as event}
        <li class="border rounded p-4 flex items-center justify-between">
          <div>
            <a href="/events/{event.id}" class="font-medium hover:underline">{event.name}</a>
            <p class="text-sm text-gray-500">{event.date} · {event.status}</p>
          </div>
          <a href="/events/{event.id}/submit" class="text-sm text-gray-500 hover:underline">Submit project</a>
        </li>
      {/each}
    </ul>
  {/if}
</section>
