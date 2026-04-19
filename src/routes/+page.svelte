<svelte:head><title>post — hackathon submissions</title></svelte:head>

<div style="max-width: 36rem; padding-top: var(--space-16);">
  <h1 class="mb-6" style="font-size: clamp(2rem, 4vw, 3rem); line-height: 1.1;">
    The minimal platform for hackathon submissions.
  </h1>
  <p class="mb-10" style="color: var(--text-muted); font-size: 1rem; line-height: 1.8; font-weight: 300;">
    Organizers create events and share a join code.
    Teams submit projects with a demo video, GitHub link, and teammates.
    Everyone browses a public gallery.
  </p>
  <div class="cluster" style="--cluster-gap: var(--space-3);">
    <a href="/login" class="btn btn-primary" style="padding: var(--space-3) var(--space-8);">get started</a>
    <a href="/join"  class="btn btn-secondary" style="padding: var(--space-3) var(--space-6);">join an event</a>
  </div>
</div>

<div style="margin-top: var(--space-24); display: grid; grid-template-columns: repeat(3, 1fr); border-top: 1px solid var(--border);">
  <div style="padding: var(--space-8) var(--space-8) var(--space-8) 0; border-right: 1px solid var(--border);">
    <p class="section-label mb-4">01 — organize</p>
    <p style="font-size: 0.875rem; color: var(--text-muted); line-height: 1.7;">Create an event in seconds. Participants join with an 8-character code.</p>
  </div>
  <div style="padding: var(--space-8); border-right: 1px solid var(--border);">
    <p class="section-label mb-4">02 — submit</p>
    <p style="font-size: 0.875rem; color: var(--text-muted); line-height: 1.7;">Teams add a demo video, GitHub repo, live link, and list their teammates.</p>
  </div>
  <div style="padding: var(--space-8) 0 var(--space-8) var(--space-8);">
    <p class="section-label mb-4">03 — browse</p>
    <p style="font-size: 0.875rem; color: var(--text-muted); line-height: 1.7;">A public gallery of all submissions. No account needed to browse.</p>
  </div>
</div>
