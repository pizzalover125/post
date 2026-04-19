import { fail, redirect } from '@sveltejs/kit'
import type { Actions, PageServerLoad } from './$types'
import { getProfile, updateProfile, isUsernameAvailable } from '$lib/server/db/profiles'

export const load: PageServerLoad = async ({ locals: { safeGetSession, supabase } }) => {
  const { user } = await safeGetSession()
  if (!user) redirect(303, '/login')

  const profile = await getProfile(supabase, user.id)
  if (profile?.is_onboarded) redirect(303, '/dashboard')

  return { profile }
}

export const actions: Actions = {
  default: async ({ request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const formData = await request.formData()
    const username = formData.get('username')?.toString().trim().toLowerCase()

    if (!username) {
      return fail(400, { error: 'Username is required' })
    }

    if (!/^[a-z0-9_]{3,20}$/.test(username)) {
      return fail(400, { error: 'Username must be 3-20 characters and contain only letters, numbers, and underscores' })
    }

    const available = await isUsernameAvailable(supabase, username, user.id)
    if (!available) {
      return fail(400, { error: 'Username is already taken' })
    }

    try {
      await updateProfile(supabase, user.id, {
        username,
        is_onboarded: true
      })
    } catch (e) {
      return fail(500, { error: 'Failed to update profile' })
    }

    redirect(303, '/dashboard')
  }
}
