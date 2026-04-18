import { redirect } from '@sveltejs/kit'
import type { Actions, PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ locals: { safeGetSession }, url }) => {
  const { user } = await safeGetSession()
  if (user) redirect(303, '/dashboard')
  return { error: url.searchParams.get('error') }
}

export const actions: Actions = {
  google: async ({ locals: { supabase }, url }) => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${url.origin}/auth/callback` },
    })
    if (error) redirect(303, '/login?error=oauth_failed')
    redirect(303, data.url)
  },
  github: async ({ locals: { supabase }, url }) => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: `${url.origin}/auth/callback` },
    })
    if (error) redirect(303, '/login?error=oauth_failed')
    redirect(303, data.url)
  },
}
