import { cn } from '@/lib/utils'
import type { LeetcodeDifficulty } from '@/types/database'

const styles: Record<LeetcodeDifficulty, string> = {
  easy:   'bg-green-50 text-green-700',
  medium: 'bg-amber-50 text-amber-700',
  hard:   'bg-red-50 text-red-700',
}

const labels: Record<LeetcodeDifficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
}

export function DifficultyBadge({ difficulty, className }: { difficulty: LeetcodeDifficulty; className?: string }) {
  return (
    <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-medium', styles[difficulty], className)}>
      {labels[difficulty]}
    </span>
  )
}
