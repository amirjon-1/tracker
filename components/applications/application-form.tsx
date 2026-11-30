'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import { createApplication, updateApplication } from '@/lib/actions/applications'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import type { Database } from '@/types/database'

type Application = Database['public']['Tables']['applications']['Row']

const schema = z.object({
  company: z.string().min(1, 'Company is required'),
  role: z.string().min(1, 'Role is required'),
  status: z.enum(['wishlist', 'applied', 'oa', 'phone', 'onsite', 'offer', 'rejected', 'withdrawn']),
  applied_date: z.string().optional().nullable(),
  deadline: z.string().optional().nullable(),
  link: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  referral: z.boolean().default(false),
  notes: z.string().optional().nullable(),
})

type FormData = z.input<typeof schema>

interface ApplicationFormProps {
  application?: Application
  defaultStatus?: Application['status']
  onSuccess?: () => void
}

export function ApplicationForm({ application, defaultStatus = 'applied', onSuccess }: ApplicationFormProps) {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      company: application?.company ?? '',
      role: application?.role ?? '',
      status: application?.status ?? defaultStatus,
      applied_date: application?.applied_date ?? '',
      deadline: application?.deadline ?? '',
      link: application?.link ?? '',
      location: application?.location ?? '',
      referral: application?.referral ?? false,
      notes: application?.notes ?? '',
    },
  })

  async function onSubmit(data: FormData) {
    setError('')
    setLoading(true)
    const payload = {
      ...data,
      applied_date: data.applied_date || null,
      deadline: data.deadline || null,
      link: data.link || null,
      location: data.location || null,
    }

    const result = application
      ? await updateApplication(application.id, payload)
      : await createApplication(payload)

    if (result?.error) {
      setError(result.error)
    } else {
      onSuccess?.()
    }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2 space-y-1.5">
          <Label>Company *</Label>
          <Input {...register('company')} placeholder="Acme Corp" className="rounded-xl" />
          {errors.company && <p className="text-xs text-red-500">{errors.company.message}</p>}
        </div>

        <div className="col-span-2 space-y-1.5">
          <Label>Role *</Label>
          <Input {...register('role')} placeholder="Software Engineering Intern" className="rounded-xl" />
          {errors.role && <p className="text-xs text-red-500">{errors.role.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select
            defaultValue={application?.status ?? defaultStatus}
            onValueChange={v => setValue('status', v as FormData['status'])}
          >
            <SelectTrigger className="rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {['wishlist', 'applied', 'oa', 'phone', 'onsite', 'offer', 'rejected', 'withdrawn'].map(s => (
                <SelectItem key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Location</Label>
          <Input {...register('location')} placeholder="San Francisco, CA" className="rounded-xl" />
        </div>

        <div className="space-y-1.5">
          <Label>Applied date</Label>
          <Input type="date" {...register('applied_date')} className="rounded-xl" />
        </div>

        <div className="space-y-1.5">
          <Label>Deadline</Label>
          <Input type="date" {...register('deadline')} className="rounded-xl" />
        </div>

        <div className="col-span-2 space-y-1.5">
          <Label>Job link</Label>
          <Input {...register('link')} placeholder="https://..." className="rounded-xl" />
        </div>

        <div className="col-span-2 flex items-center gap-2">
          <input type="checkbox" id="referral" {...register('referral')} className="rounded" />
          <Label htmlFor="referral" className="cursor-pointer">I have a referral</Label>
        </div>

        <div className="col-span-2 space-y-1.5">
          <Label>Notes</Label>
          <Textarea {...register('notes')} placeholder="Recruiter name, notes…" className="rounded-xl" rows={3} />
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-[#FF385C] hover:bg-[#E0314F] text-white font-semibold"
      >
        {loading ? 'Saving…' : application ? 'Update application' : 'Add application'}
      </Button>
    </form>
  )
}
