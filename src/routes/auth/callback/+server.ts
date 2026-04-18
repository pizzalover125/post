import { redirect } from '@sveltejs/kit'
import type { RequestHandler } from './$types'
import { getProfile } from '$lib/server/db/profiles'
import { promoteInvites } from '$lib/server/db/judges'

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
      if (user.email) {
        await promoteInvites(user.email, user.id).catch((err) => {
          console.error('[auth/callback] promoteInvites error:', err)
        })
      }

      const profile = await getProfile(supabase, user.id)
      if (profile && !profile.is_onboarded) {
        redirect(303, '/onboarding')
      }
      redirect(303, next)
    }
  }

  redirect(303, '/login?error=oauth_failed')
}
