'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const goalsSchema = z.object({
  week_start: z.string(),
  target_problems: z.number().int().min(0),
  target_applications: z.number().int().min(0),
  target_prep_sessions: z.number().int().min(0),
})

export async function upsertWeeklyGoals(data: unknown) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const parsed = goalsSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const { error } = await supabase
    .from('weekly_goals')
    .upsert(
      { ...parsed.data, user_id: user.id },
      { onConflict: 'user_id,week_start' }
    )

  if (error) return { error: error.message }

  revalidatePath('/goals')
  revalidatePath('/')
  return { success: true }
}
