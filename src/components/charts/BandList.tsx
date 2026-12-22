import type { LensBand } from '@/services/educatorApi'
import { displayName } from '@/hooks/useProfileScores'

/** Lens bands in words. The number appears only when the server sent one. */
export function BandList({ bands }: { bands: LensBand[] }) {
  if (bands.length === 0) return <NoStrengthsYet />
  return (
    <ul className='h-full w-full space-y-3 overflow-auto p-4'>
      {bands.map(b => (
        <li key={b.legacyKey} className='rounded-lg border p-3'>
          <p className='flex justify-between gap-2 font-medium'>
            <span>{displayName(b.legacyKey, 'intelligence')}</span>
            <span>
              {typeof b.score === 'number' && `${Math.round(b.score)} · `}
              {b.bandLabel}
            </span>
          </p>
          <p className='text-sm text-muted-foreground'>{b.guidance}</p>
        </li>
      ))}
    </ul>
  )
}

export function NoStrengthsYet() {
  return (
    <p className='flex h-full w-full items-center justify-center p-4 text-center text-sm text-muted-foreground'>
      No clear strengths yet. More answers are needed first.
    </p>
  )
}
