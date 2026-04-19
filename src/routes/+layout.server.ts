import { redirect } from '@sveltejs/kit'
import type { LayoutServerLoad } from './$types'
import { getProfile } from '$lib/server/db/profiles'

const ONBOARDING_EXEMPT = ['/onboarding', '/login', '/logout', '/auth']

export const load: LayoutServerLoad = async ({ url, locals: { safeGetSession, supabase } }) => {
  const { session, user } = await safeGetSession()

  if (user && !ONBOARDING_EXEMPT.some((p) => url.pathname.startsWith(p))) {
    const profile = await getProfile(supabase, user.id)
    if (profile && !profile.is_onboarded) {
      redirect(303, '/onboarding')
    }
  }

  return { session, user }
}
