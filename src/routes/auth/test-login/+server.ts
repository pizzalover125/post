import { dev } from '$app/environment'
import { error, json } from '@sveltejs/kit'
import { createSupabaseAdminClient } from '$lib/server/supabase'
import type { RequestHandler } from './$types'

export const POST: RequestHandler = async ({ request, locals: { supabase } }) => {
  if (!dev) error(404)

  const { email } = await request.json()
  const admin = createSupabaseAdminClient()

  await admin.auth.admin.createUser({
    email,
    password: 'test-password-123',
    email_confirm: true,
    user_metadata: { full_name: email.split('@')[0] },
  })

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password: 'test-password-123',
  })

  if (signInError) error(500, signInError.message)

  return json({ ok: true })
}
