# Email OTP Auth Design

## Goal

Allow users to sign in with a 6-digit code sent to their email, alongside the existing Google OAuth option.

## Architecture

Extends the existing `/login` route. Two new server actions (`sendOtp`, `verifyOtp`) added to `src/routes/login/+page.server.ts`. The login page renders either the email-entry form (step 1) or the code-entry form (step 2) based on a `step` query param (`?step=verify&email=...`). Supabase's built-in OTP handles email delivery and code verification. No new routes needed.

**Tech Stack:** SvelteKit (Svelte 5 runes), Supabase Auth (`signInWithOtp`, `verifyOtp`), `@supabase/ssr`

---

## Flow

### Step 1 — Email entry

- Login page shows email input + "send code" button, and the existing Google button below.
- On submit → `sendOtp` action → `supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } })`.
- On success → redirect to `/login?step=verify&email=<encoded>`.
- On error → show inline error.

### Step 2 — Code entry

- Login page detects `?step=verify` and shows a 6-digit code input + "verify" button.
- Email shown read-only above the input so user knows where code was sent.
- "← back" link clears params and returns to step 1.
- On submit → `verifyOtp` action → `supabase.auth.verifyOtp({ email, token, type: 'email' })`.
- On success → Supabase sets session cookies directly in the server action → call `promoteInvites(user.email, user.id)` → check `profile.is_onboarded` → redirect to `/onboarding` or `/dashboard`.
- On error (wrong/expired code) → show inline error, stay on step 2.

---

## Modified Files

| File | Change |
|---|---|
| `src/routes/login/+page.server.ts` | Add `sendOtp` and `verifyOtp` actions; update load to pass `step` and `email` from query params |
| `src/routes/login/+page.svelte` | Render step 1 (email form + Google button) or step 2 (code form) based on `data.step` |

---

## Error Handling

- Invalid email format → `sendOtp` returns `fail(400)` with message before calling Supabase.
- Supabase OTP send failure → return `fail(500, { error: 'Failed to send code. Try again.' })`.
- Wrong or expired code → `verifyOtp` returns `fail(400, { error: 'Invalid or expired code.' })`.
- Code input not 6 digits → client `pattern="[0-9]{6}"` + server length check before calling Supabase.

---

## Notes

- `shouldCreateUser: true` — new users get an account created on first OTP send; existing users just get a code.
- No new DB migration needed — Supabase manages OTP tokens internally.
- After successful `verifyOtp`, the session is already set; `promoteInvites` and onboarding check are done inline in the action (same logic as `/auth/callback`).
- Google OAuth stays on step 1 as an alternative option.
