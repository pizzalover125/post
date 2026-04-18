import { redirect } from '@sveltejs/kit'
import type { RequestHandler } from './$types'
import { getProfile } from '$lib/server/db/profiles'

export const GET: RequestHandler = async ({ url, locals: { supabase } }) => {
  const code = url.searchParams.get('code')
  const next = url.searchParams.get('next') ?? '/dashboard'

  if (code) {
    const { data: { user }, error } = await supabase.auth.exchangeCodeForSession(code)
    if (error) {
      console.error('[auth/callback] exchange error:', error)
      redirect(303, '/login?error=oauth_failed')
    }

    if (user) {
      const profile = await getProfile(supabase, user.id)
      if (profile && !profile.is_onboarded) {
        redirect(303, '/onboarding')
      }
      redirect(303, next)
    }
  }

  redirect(303, '/login?error=oauth_failed')
}
