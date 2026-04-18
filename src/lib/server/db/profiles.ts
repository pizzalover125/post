import type { SupabaseClient } from '@supabase/supabase-js'
import type { Profile } from '$lib/types'

export async function getProfile(supabase: SupabaseClient, id: string): Promise<Profile | null> {
  const { data } = await supabase.from('profiles').select('*').eq('id', id).single()
  return data
}

export async function searchProfilesByUsername(
  supabase: SupabaseClient,
  query: string,
  limit = 10
): Promise<Profile[]> {
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .ilike('username', `%${query}%`)
    .limit(limit)
  return data ?? []
}
