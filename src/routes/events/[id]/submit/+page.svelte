<script lang="ts">
  import type { ActionData, PageData } from './$types'
  let { data, form }: { data: PageData; form: ActionData } = $props()
</script>

<svelte:head>
  <title>{data.project ? 'edit project' : 'submit project'} — {data.event.name}</title>
</svelte:head>

<div style="max-width: 32rem;">
  <div class="page-head">
    <div>
      <p class="text-sm text-muted mb-2">
        <a href="/events/{data.event.id}">{data.event.name}</a> / {data.project ? 'edit' : 'submit'}
      </p>
      <h1>{data.project ? 'edit project' : 'submit project'}</h1>
    </div>
  </div>

  {#if form?.error}
    <div class="alert alert-error mb-6">{form.error}</div>
  {/if}

  <form method="POST" style="display: flex; flex-direction: column; gap: var(--space-6);">
    <div class="field">
      <label for="name" class="label">Project name</label>
      <input id="name" name="name" type="text" required value={data.project?.name ?? ''} class="input" />
    </div>

    <div class="field">
      <label for="description" class="label">Description</label>
      <textarea id="description" name="description" required rows="4" class="input">{data.project?.description ?? ''}</textarea>
    </div>

    <div class="field">
      <label for="video_url" class="label">Demo video URL</label>
      <input id="video_url" name="video_url" type="url" required value={data.project?.video_url ?? ''} class="input" placeholder="https://youtube.com/watch?v=..." />
    </div>

    <div class="field">
      <label for="github_url" class="label">GitHub URL <span class="text-muted" style="text-transform: none; font-size: 0.7rem;">(optional)</span></label>
      <input id="github_url" name="github_url" type="url" value={data.project?.github_url ?? ''} class="input" placeholder="https://github.com/..." />
    </div>

    <div class="field">
      <label for="demo_url" class="label">Live demo URL <span class="text-muted" style="text-transform: none; font-size: 0.7rem;">(optional)</span></label>
      <input id="demo_url" name="demo_url" type="url" value={data.project?.demo_url ?? ''} class="input" placeholder="https://myproject.vercel.app" />
    </div>

    {#if data.eventAttendees.length > 0}
      <div class="field">
        <span class="label">Team members <span class="text-muted" style="text-transform: none; font-size: 0.7rem;">(optional)</span></span>
        <p class="field-hint mb-2">Select fellow attendees.</p>
        <div style="display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-4); border: 1px solid var(--border); border-radius: var(--radius); background: var(--surface); max-height: 10rem; overflow-y: auto;">
          {#each data.eventAttendees as attendee}
            <label style="display: flex; align-items: center; gap: var(--space-3); cursor: pointer; font-size: 0.875rem; color: var(--text-muted);">
              <input
                type="checkbox"
                name="team_members"
                value={attendee.id}
                checked={data.teamMembers.some((m) => m.id === attendee.id)}
                style="accent-color: #fff; width: 14px; height: 14px;"
              />
              {attendee.username}
            </label>
          {/each}
        </div>
      </div>
    {/if}

    <div>
      <button type="submit" class="btn btn-primary" style="padding: var(--space-3) var(--space-8);">
        {data.project ? 'save changes' : 'submit project'}
      </button>
    </div>
  </form>
</div>
