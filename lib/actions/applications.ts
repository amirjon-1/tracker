'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { ApplicationStatus } from '@/types/database'

const applicationSchema = z.object({
  company: z.string().min(1, 'Company is required'),
  role: z.string().min(1, 'Role is required'),
  status: z.enum(['wishlist', 'applied', 'oa', 'phone', 'onsite', 'offer', 'rejected', 'withdrawn']),
  applied_date: z.string().optional().nullable(),
  deadline: z.string().optional().nullable(),
  link: z.string().url().optional().nullable().or(z.literal('')),
  location: z.string().optional().nullable(),
  referral: z.boolean().default(false),
  notes: z.string().optional().nullable(),
})

export async function createApplication(data: unknown) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const parsed = applicationSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const payload = {
    ...parsed.data,
    user_id: user.id,
    link: parsed.data.link || null,
  }

  const { error } = await supabase.from('applications').insert(payload)
  if (error) return { error: error.message }

  revalidatePath('/applications')
  revalidatePath('/')
  return { success: true }
}

export async function updateApplication(id: string, data: unknown) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const parsed = applicationSchema.partial().safeParse(data)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const { error } = await supabase
    .from('applications')
    .update(parsed.data)
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/applications')
  revalidatePath('/')
  return { success: true }
}

export async function updateApplicationStatus(id: string, status: ApplicationStatus) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('applications')
    .update({ status })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/applications')
  return { success: true }
}

export async function deleteApplication(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('applications')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/applications')
  revalidatePath('/')
  return { success: true }
}
