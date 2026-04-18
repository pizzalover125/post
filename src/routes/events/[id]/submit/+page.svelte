<script lang="ts">
  import type { ActionData, PageData } from './$types'

  let { data, form }: { data: PageData; form: ActionData } = $props()
</script>

<svelte:head>
  <title>{data.project ? 'Edit' : 'Submit'} Project — {data.event.name}</title>
</svelte:head>

<div class="max-w-lg">
  <h1 class="text-2xl font-bold mb-6">
    {data.project ? 'Edit your project' : 'Submit your project'}
  </h1>

  {#if form?.error}
    <p class="text-red-600 text-sm mb-4">{form.error}</p>
  {/if}

  <form method="POST" class="space-y-4">
    <div>
      <label for="name" class="block text-sm font-medium mb-1">Project name</label>
      <input
        id="name"
        name="name"
        type="text"
        required
        value={data.project?.name ?? ''}
        class="w-full border rounded px-3 py-2 text-sm"
      />
    </div>

    <div>
      <label for="description" class="block text-sm font-medium mb-1">Description</label>
      <textarea
        id="description"
        name="description"
        required
        rows="4"
        class="w-full border rounded px-3 py-2 text-sm"
      >{data.project?.description ?? ''}</textarea>
    </div>

    <div>
      <label for="video_url" class="block text-sm font-medium mb-1">Demo video URL</label>
      <input
        id="video_url"
        name="video_url"
        type="url"
        required
        value={data.project?.video_url ?? ''}
        class="w-full border rounded px-3 py-2 text-sm"
        placeholder="https://youtube.com/watch?v=..."
      />
    </div>

    <div>
      <label for="github_url" class="block text-sm font-medium mb-1">GitHub URL <span class="text-gray-400">(optional)</span></label>
      <input
        id="github_url"
        name="github_url"
        type="url"
        value={data.project?.github_url ?? ''}
        class="w-full border rounded px-3 py-2 text-sm"
        placeholder="https://github.com/..."
      />
    </div>

    <div>
      <label for="demo_url" class="block text-sm font-medium mb-1">Live demo URL <span class="text-gray-400">(optional)</span></label>
      <input
        id="demo_url"
        name="demo_url"
        type="url"
        value={data.project?.demo_url ?? ''}
        class="w-full border rounded px-3 py-2 text-sm"
        placeholder="https://myproject.vercel.app"
      />
    </div>

    <div>
      <label class="block text-sm font-medium mb-1">Team members <span class="text-gray-400">(optional)</span></label>
      <p class="text-xs text-gray-500 mb-2">Select event attendees to add to your team.</p>
      <div class="border rounded px-3 py-2 space-y-1 max-h-40 overflow-y-auto">
        {#each data.eventAttendees as attendee}
          <label class="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="team_members"
              value={attendee.id}
              checked={data.teamMembers.some((m) => m.id === attendee.id)}
            />
            {attendee.username}
          </label>
        {/each}
      </div>
    </div>

    <button
      type="submit"
      class="bg-black text-white px-6 py-2 rounded text-sm font-medium hover:bg-gray-800"
    >
      {data.project ? 'Save changes' : 'Submit project'}
    </button>
  </form>
</div>
