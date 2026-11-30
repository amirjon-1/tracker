'use client'

import { useMemo } from 'react'
import { format, eachDayOfInterval, subMonths, startOfDay } from 'date-fns'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

interface HeatmapProps {
  dates: string[]
}

export function LeetcodeHeatmap({ dates }: HeatmapProps) {
  const { cells, weeks } = useMemo(() => {
    const end = new Date()
    const start = subMonths(end, 6)
    const days = eachDayOfInterval({ start, end })

    const countByDate: Record<string, number> = {}
    for (const d of dates) {
      const key = d.slice(0, 10)
      countByDate[key] = (countByDate[key] ?? 0) + 1
    }

    // Pad to start on Sunday
    const paddedDays: (Date | null)[] = []
    const firstDay = days[0].getDay()
    for (let i = 0; i < firstDay; i++) paddedDays.push(null)
    paddedDays.push(...days)

    const weeksArr: (Date | null)[][] = []
    for (let i = 0; i < paddedDays.length; i += 7) {
      weeksArr.push(paddedDays.slice(i, i + 7))
    }

    return {
      cells: countByDate,
      weeks: weeksArr,
    }
  }, [dates])

  function getColor(count: number) {
    if (count === 0) return '#EBEBEB'
    if (count === 1) return '#fecdd3'
    if (count === 2) return '#fb7185'
    if (count <= 4) return '#f43f5e'
    return '#be123c'
  }

  const months = useMemo(() => {
    const end = new Date()
    const start = subMonths(end, 6)
    const result: { label: string; col: number }[] = []
    let cur = start
    while (cur <= end) {
      result.push({ label: format(cur, 'MMM'), col: 0 })
      cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1)
    }
    return result
  }, [])

  return (
    <TooltipProvider>
      <div className="overflow-x-auto">
        <div className="flex gap-1" style={{ minWidth: 'fit-content' }}>
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map((day, di) => {
                if (!day) return <div key={di} className="w-3 h-3" />
                const key = format(day, 'yyyy-MM-dd')
                const count = cells[key] ?? 0
                return (
                  <Tooltip key={di}>
                    <TooltipTrigger render={<div className="w-3 h-3 rounded-sm cursor-default" style={{ backgroundColor: getColor(count) }} />} />
                    <TooltipContent>
                      <p className="text-xs">{format(day, 'MMM d')}: {count} problem{count !== 1 ? 's' : ''}</p>
                    </TooltipContent>
                  </Tooltip>
                )
              })}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-1.5 mt-2">
          <span className="text-xs text-[#717171]">Less</span>
          {[0, 1, 2, 3, 5].map(n => (
            <div key={n} className="w-3 h-3 rounded-sm" style={{ backgroundColor: getColor(n) }} />
          ))}
          <span className="text-xs text-[#717171]">More</span>
        </div>
      </div>
    </TooltipProvider>
  )
}
