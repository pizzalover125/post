import type { SupabaseClient } from '@supabase/supabase-js'
import type { Score, ProjectResult } from '$lib/types'

export async function getScoresForJudge(
  supabase: SupabaseClient,
  eventId: string,
  judgeId: string
): Promise<Score[]> {
  const { data: categories } = await supabase
    .from('judge_categories')
    .select('id')
    .eq('event_id', eventId)

  const categoryIds = (categories ?? []).map((c: any) => c.id as string)
  if (categoryIds.length === 0) return []

  const { data } = await supabase
    .from('scores')
    .select('*')
    .eq('judge_id', judgeId)
    .in('category_id', categoryIds)

  return (data ?? []) as Score[]
}

export async function upsertScores(
  supabase: SupabaseClient,
  entries: { projectId: string; judgeId: string; categoryId: string; score: number }[]
): Promise<void> {
  const rows = entries.map((e) => ({
    project_id: e.projectId,
    judge_id: e.judgeId,
    category_id: e.categoryId,
    score: e.score,
    updated_at: new Date().toISOString(),
  }))
  const { error } = await supabase
    .from('scores')
    .upsert(rows, { onConflict: 'project_id,judge_id,category_id' })
  if (error) throw new Error(error.message)
}

export async function getResultsForOrganizer(
  supabase: SupabaseClient,
  eventId: string
): Promise<ProjectResult[]> {
  const { data: categories } = await supabase
    .from('judge_categories')
    .select('id')
    .eq('event_id', eventId)

  const categoryIds = (categories ?? []).map((c: any) => c.id as string)
  if (categoryIds.length === 0) return []

  const { data: scores } = await supabase
    .from('scores')
    .select('project_id, score, project:projects(name)')
    .in('category_id', categoryIds)

  if (!scores || scores.length === 0) return []

  const projectMap: Record<string, { name: string; total: number; count: number }> = {}
  for (const s of scores) {
    const name = (s as any).project?.name ?? ''
    if (!projectMap[s.project_id]) {
      projectMap[s.project_id] = { name, total: 0, count: 0 }
    }
    projectMap[s.project_id].total += s.score
    projectMap[s.project_id].count += 1
  }

  return Object.entries(projectMap)
    .map(([projectId, { name, total, count }]) => ({
      projectId,
      projectName: name,
      avg: count > 0 ? total / count : 0,
      total,
    }))
    .sort((a, b) => b.avg - a.avg || b.total - a.total)
}
