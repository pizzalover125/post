import type { SupabaseClient } from '@supabase/supabase-js'
import type { JudgeCategory } from '$lib/types'

export async function getCategories(
  supabase: SupabaseClient,
  eventId: string
): Promise<JudgeCategory[]> {
  const { data } = await supabase
    .from('judge_categories')
    .select('*')
    .eq('event_id', eventId)
    .order('position', { ascending: true })
  return (data ?? []) as JudgeCategory[]
}

export async function addCategory(
  supabase: SupabaseClient,
  eventId: string,
  name: string
): Promise<JudgeCategory> {
  const { data: existing } = await supabase
    .from('judge_categories')
    .select('position')
    .eq('event_id', eventId)
    .order('position', { ascending: false })
    .limit(1)

  const nextPosition = existing && existing.length > 0 ? existing[0].position + 1 : 0

  const { data, error } = await supabase
    .from('judge_categories')
    .insert({ event_id: eventId, name: name.trim(), position: nextPosition })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as JudgeCategory
}

export async function deleteCategory(
  supabase: SupabaseClient,
  categoryId: string
): Promise<void> {
  const { error } = await supabase
    .from('judge_categories')
    .delete()
    .eq('id', categoryId)
  if (error) throw new Error(error.message)
}

export async function moveCategory(
  supabase: SupabaseClient,
  eventId: string,
  categoryId: string,
  direction: 'up' | 'down'
): Promise<void> {
  const categories = await getCategories(supabase, eventId)
  const idx = categories.findIndex((c) => c.id === categoryId)
  if (idx < 0) return

  const swapIdx = direction === 'up' ? idx - 1 : idx + 1
  if (swapIdx < 0 || swapIdx >= categories.length) return

  const a = categories[idx]
  const b = categories[swapIdx]

  await supabase.from('judge_categories').update({ position: b.position }).eq('id', a.id)
  await supabase.from('judge_categories').update({ position: a.position }).eq('id', b.id)
}
