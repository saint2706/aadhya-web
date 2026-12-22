import { Dumbbell } from 'lucide-react'
import DomainProfile from './DomainProfile'
import { PHYSICAL_HIDDEN, usePhysicalScores } from '@/hooks/useProfileScores'
import { ATTRIBUTES_BY_DOMAIN } from '@/constants/activity-constants'
import type { DomainProfileConfig, ScoresQuery } from '@/types/domain-profile'

const config: DomainProfileConfig = {
  domain: 'physical',
  title: 'Physical',
  icon: Dumbbell,
  color: '#059669',
  basePath: '/pehachan/physical',
  attributes: ATTRIBUTES_BY_DOMAIN.physical,
}

function Physical() {
  const query = usePhysicalScores()
  const scoresQuery: ScoresQuery = {
    ...query,
    data: query.data?.physical ?? undefined,
  }

  return (
    <DomainProfile
      config={config}
      scoresQuery={scoresQuery}
      hiddenMessage={
        query.data?.physical === null ? PHYSICAL_HIDDEN : undefined
      }
    />
  )
}

export default Physical
