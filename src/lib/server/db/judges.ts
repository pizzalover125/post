import type { SupabaseClient } from '@supabase/supabase-js'
import type { Profile, JudgeInvite } from '$lib/types'
import { createAdminClient } from '$lib/server/supabase-admin'

export async function getJudges(supabase: SupabaseClient, eventId: string): Promise<Profile[]> {
  const { data } = await supabase
    .from('event_members')
    .select('profiles(*)')
    .eq('event_id', eventId)
    .eq('role', 'judge')
  return (data ?? []).map((m: any) => m.profiles as Profile)
}

export async function getPendingInvites(
  supabase: SupabaseClient,
  eventId: string
): Promise<JudgeInvite[]> {
  const { data } = await supabase
    .from('judge_invites')
    .select('*')
    .eq('event_id', eventId)
    .order('invited_at', { ascending: false })
  return (data ?? []) as JudgeInvite[]
}

export async function addJudgeByEmail(
  supabase: SupabaseClient,
  eventId: string,
  email: string
): Promise<{ status: 'added' | 'invited' | 'error'; message?: string }> {
  const admin = createAdminClient()

  const { data: userId, error: rpcError } = await admin.rpc('get_user_id_by_email', {
    p_email: email.toLowerCase(),
  })

  if (rpcError) return { status: 'error', message: 'Failed to look up email' }

  if (userId) {
    const { data: existing } = await admin
      .from('event_members')
      .select('role')
      .eq('event_id', eventId)
      .eq('user_id', userId)
      .maybeSingle()

    if (existing?.role === 'judge')     return { status: 'error', message: 'Already a judge for this event' }
    if (existing?.role === 'attendee')  return { status: 'error', message: 'This user is already a participant — they cannot also be a judge' }
    if (existing?.role === 'organizer') return { status: 'error', message: 'Organizer cannot be a judge' }

    const { error: insertError } = await admin
      .from('event_members')
      .insert({ event_id: eventId, user_id: userId, role: 'judge' })

    if (insertError) return { status: 'error', message: 'Failed to add judge' }
    return { status: 'added' }
  }

  const { data: existingInvite } = await admin
    .from('judge_invites')
    .select('email')
    .eq('event_id', eventId)
    .eq('email', email.toLowerCase())
    .maybeSingle()

  if (existingInvite) return { status: 'error', message: 'Invite already sent to this email' }

  const { error: inviteError } = await admin
    .from('judge_invites')
    .insert({ event_id: eventId, email: email.toLowerCase() })

  if (inviteError) return { status: 'error', message: 'Failed to send invite' }
  return { status: 'invited' }
}

export async function removeJudge(
  supabase: SupabaseClient,
  eventId: string,
  userId: string
): Promise<void> {
  const admin = createAdminClient()
  const { error } = await admin
    .from('event_members')
    .delete()
    .eq('event_id', eventId)
    .eq('user_id', userId)
    .eq('role', 'judge')
  if (error) throw new Error(error.message)
}

export async function removePendingInvite(
  supabase: SupabaseClient,
  eventId: string,
  email: string
): Promise<void> {
  const { error } = await supabase
    .from('judge_invites')
    .delete()
    .eq('event_id', eventId)
    .eq('email', email.toLowerCase())
  if (error) throw new Error(error.message)
}

export async function promoteInvites(email: string, userId: string): Promise<void> {
  const admin = createAdminClient()

  const { data: invites } = await admin
    .from('judge_invites')
    .select('event_id')
    .eq('email', email.toLowerCase())

  if (!invites || invites.length === 0) return

  for (const invite of invites) {
    await admin
      .from('event_members')
      .insert({ event_id: invite.event_id, user_id: userId, role: 'judge' })
      .select()
  }

  await admin.from('judge_invites').delete().eq('email', email.toLowerCase())
}
