import type { SupabaseClient } from '@supabase/supabase-js'
import type { Profile } from '$lib/types'

export async function getProfile(supabase: SupabaseClient, id: string): Promise<Profile | null> {
  const { data } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle()
  return data
}

export async function updateProfile(
  supabase: SupabaseClient,
  id: string,
  updates: Partial<Omit<Profile, 'id' | 'created_at'>>
) {
  const { error } = await supabase.from('profiles').update(updates).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function isUsernameAvailable(
  supabase: SupabaseClient,
  username: string,
  excludeUserId?: string
): Promise<boolean> {
  let query = supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('username', username.toLowerCase())

  if (excludeUserId) query = query.neq('id', excludeUserId)

  const { count } = await query
  return (count ?? 1) === 0
}
