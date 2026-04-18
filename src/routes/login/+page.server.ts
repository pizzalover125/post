import { redirect, fail } from '@sveltejs/kit'
import type { Actions, PageServerLoad } from './$types'
import { getProfile } from '$lib/server/db/profiles'
import { promoteInvites } from '$lib/server/db/judges'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const VALID_STEPS = new Set(['email', 'verify'])

export const load: PageServerLoad = async ({ locals: { safeGetSession }, url }) => {
  const { user } = await safeGetSession()
  if (user) redirect(303, '/dashboard')

  const rawStep  = url.searchParams.get('step') ?? 'email'
  const step     = VALID_STEPS.has(rawStep) ? rawStep : 'email'
  const rawEmail = url.searchParams.get('email') ?? ''
  const email    = EMAIL_RE.test(rawEmail) ? rawEmail : ''
  const error    = url.searchParams.get('error') === 'oauth_failed' ? 'oauth_failed' : null

  return { step, email, error }
}

export const actions: Actions = {
  google: async ({ locals: { supabase }, url }) => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${url.origin}/auth/callback` },
    })
    if (error || !data.url) return fail(500, { error: 'OAuth failed. Try again.' })
    redirect(303, data.url)
  },

  sendOtp: async ({ request, locals: { supabase } }) => {
    const formData = await request.formData()
    const email    = formData.get('email')?.toString().trim().toLowerCase() ?? ''

    if (!email || !EMAIL_RE.test(email)) {
      return fail(400, { error: 'Enter a valid email address.' })
    }

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    })

    if (error) {
      return fail(500, { error: 'Failed to send code. Try again.' })
    }

    redirect(303, `/login?step=verify&email=${encodeURIComponent(email)}`)
  },

  // Requires Supabase project configured for OTP (not magic link) email auth
  verifyOtp: async ({ request, locals: { supabase } }) => {
    const formData = await request.formData()
    const email    = formData.get('email')?.toString().trim().toLowerCase() ?? ''
    const token    = formData.get('token')?.toString().trim() ?? ''

    if (!email || !EMAIL_RE.test(email)) {
      return fail(400, { error: 'Invalid email.' })
    }
    if (!/^\d{6}$/.test(token)) {
      return fail(400, { error: 'Code must be 6 digits.' })
    }

    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    })

    if (error || !data.user) {
      return fail(400, { error: 'Invalid or expired code.' })
    }

    await promoteInvites(email, data.user.id).catch((err) => {
      console.error('[verifyOtp] promoteInvites error for user', data.user!.id, err)
    })

    const profile = await getProfile(supabase, data.user.id).catch(() => null)
    if (!profile || !profile.is_onboarded) {
      redirect(303, '/onboarding')
    }

    redirect(303, '/dashboard')
  },
}
