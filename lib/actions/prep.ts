'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const prepSchema = z.object({
  type: z.enum(['mock_interview', 'behavioral', 'system_design', 'resume', 'networking', 'other']),
  title: z.string().min(1, 'Title is required'),
  duration_minutes: z.number().int().positive().optional().nullable(),
  session_date: z.string(),
  notes: z.string().optional().nullable(),
})

export async function createPrepSession(data: unknown) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const parsed = prepSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const { error } = await supabase.from('prep_sessions').insert({
    ...parsed.data,
    user_id: user.id,
  })

  if (error) return { error: error.message }

  revalidatePath('/prep')
  revalidatePath('/')
  return { success: true }
}

export async function updatePrepSession(id: string, data: unknown) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const parsed = prepSchema.partial().safeParse(data)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const { error } = await supabase
    .from('prep_sessions')
    .update(parsed.data)
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/prep')
  return { success: true }
}

export async function deletePrepSession(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('prep_sessions')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/prep')
  revalidatePath('/')
  return { success: true }
}
