import { redirect, fail } from '@sveltejs/kit'
import type { Actions, PageServerLoad } from './$types'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const load: PageServerLoad = async ({ locals: { safeGetSession }, url }) => {
  const { user } = await safeGetSession()
  if (user) redirect(303, '/dashboard')

  const step     = url.searchParams.get('step') === 'sent' ? 'sent' : 'email'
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

  sendLink: async ({ request, locals: { supabase }, url }) => {
    const formData = await request.formData()
    const email    = formData.get('email')?.toString().trim().toLowerCase() ?? ''

    if (!email || !EMAIL_RE.test(email)) {
      return fail(400, { error: 'Enter a valid email address.' })
    }

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: `${url.origin}/auth/callback`,
      },
    })

    if (error) {
      return fail(500, { error: 'Failed to send link. Try again.' })
    }

    redirect(303, `/login?step=sent&email=${encodeURIComponent(email)}`)
  },
}
