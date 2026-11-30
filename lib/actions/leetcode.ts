'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const leetcodeSchema = z.object({
  problem_name: z.string().min(1, 'Problem name is required'),
  problem_url: z.string().url().optional().nullable().or(z.literal('')),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  topics: z.array(z.string()).default([]),
  solved_date: z.string(),
  time_minutes: z.number().int().positive().optional().nullable(),
  outcome: z.enum(['solved_clean', 'solved_with_hints', 'failed', 'revisit']),
  notes: z.string().optional().nullable(),
})

export async function createLeetcodeEntry(data: unknown) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const parsed = leetcodeSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const payload = {
    ...parsed.data,
    user_id: user.id,
    problem_url: parsed.data.problem_url || null,
  }

  const { error } = await supabase.from('leetcode_entries').insert(payload)
  if (error) return { error: error.message }

  revalidatePath('/leetcode')
  revalidatePath('/')
  return { success: true }
}

export async function updateLeetcodeEntry(id: string, data: unknown) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const parsed = leetcodeSchema.partial().safeParse(data)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const { error } = await supabase
    .from('leetcode_entries')
    .update(parsed.data)
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/leetcode')
  return { success: true }
}

export async function deleteLeetcodeEntry(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('leetcode_entries')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/leetcode')
  revalidatePath('/')
  return { success: true }
}
