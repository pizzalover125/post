<script lang="ts">
  import type { ActionData, PageData } from './$types'

  let { data, form }: { data: PageData; form: ActionData } = $props()
</script>

<svelte:head>
  <title>{data.project ? 'Edit' : 'Submit'} Project — {data.event.name}</title>
</svelte:head>

<div class="card" style="max-width: 40rem;">
  <h1 class="mb-6">
    {data.project ? 'Edit your project' : 'Submit your project'}
  </h1>

  {#if form?.error}
    <p class="text-error text-sm mb-4">{form.error}</p>
  {/if}

  <form method="POST" class="stack">
    <div class="stack-sm">
      <label for="name" class="text-sm font-bold">Project name</label>
      <input
        id="name"
        name="name"
        type="text"
        required
        value={data.project?.name ?? ''}
        class="input"
      />
    </div>

    <div class="stack-sm">
      <label for="description" class="text-sm font-bold">Description</label>
      <textarea
        id="description"
        name="description"
        required
        rows="4"
        class="input"
      >{data.project?.description ?? ''}</textarea>
    </div>

    <div class="stack-sm">
      <label for="video_url" class="text-sm font-bold">Demo video URL</label>
      <input
        id="video_url"
        name="video_url"
        type="url"
        required
        value={data.project?.video_url ?? ''}
        class="input"
        placeholder="https://youtube.com/watch?v=..."
      />
    </div>

    <div class="stack-sm">
      <label for="github_url" class="text-sm font-bold">GitHub URL <span class="text-muted" style="font-weight: 400;">(optional)</span></label>
      <input
        id="github_url"
        name="github_url"
        type="url"
        value={data.project?.github_url ?? ''}
        class="input"
        placeholder="https://github.com/..."
      />
    </div>

    <div class="stack-sm">
      <label for="demo_url" class="text-sm font-bold">Live demo URL <span class="text-muted" style="font-weight: 400;">(optional)</span></label>
      <input
        id="demo_url"
        name="demo_url"
        type="url"
        value={data.project?.demo_url ?? ''}
        class="input"
        placeholder="https://myproject.vercel.app"
      />
    </div>

    <div class="stack-sm">
      <label class="text-sm font-bold">Team members <span class="text-muted" style="font-weight: 400;">(optional)</span></label>
      <p class="text-xs text-muted mb-2">Select event attendees to add to your team.</p>
      <div class="card stack-sm" style="padding: var(--space-2); max-height: 10rem; overflow-y: auto;">
        {#each data.eventAttendees as attendee}
          <label class="cluster" style="--cluster-gap: var(--space-2); cursor: pointer; font-size: var(--text-sm);">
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

    <div class="mt-4">
      <button
        type="submit"
        class="btn btn-primary"
      >
        {data.project ? 'Save changes' : 'Submit project'}
      </button>
    </div>
  </form>
</div>
