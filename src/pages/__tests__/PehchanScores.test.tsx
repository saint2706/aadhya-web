import type { ComponentType, ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { render } from '@/test/utils'
import { StudentContext } from '@/contexts/StudentContext'
import { ApiError } from '@/lib/axios'
import Dashboard from '@/pages/person/pehchan/Dashboard'
import Intelligence from '@/pages/person/pehchan/Intelligence'
import Physical from '@/pages/person/pehchan/Physical'
import Stats from '@/pages/person/pehchan/Stats'
import CareersOverview from '@/pages/person/pehchan/careers/CareersOverview'
import IntelligenceSkills from '@/pages/person/pehchan/careers/IntelligenceSkills'
import NsqfRoles from '@/pages/person/pehchan/careers/NsqfRoles'
import SkillsVocations from '@/pages/person/pehchan/careers/SkillsVocations'
import AllStrengths from '@/pages/person/pehchan/plan/AllStrengths'
import IntelligenceProfile from '@/pages/person/pehchan/plan/IntelligenceProfile'
import LearningStyles from '@/pages/person/pehchan/plan/LearningStyles'
import PlanOverview from '@/pages/person/pehchan/plan/PlanOverview'
import TopStrengths from '@/pages/person/pehchan/plan/TopStrengths'
import { activitiesApi } from '@/services/activitiesApi'
import { authService } from '@/services/authService'
import { educatorApi, type LensBand } from '@/services/educatorApi'
import type { DotData } from '@/types/dot'

vi.mock('@/services/activitiesApi')
vi.mock('@/services/authService')
vi.mock('@/services/educatorApi')
// The real one picks what to show by measured size, which is 0 here
vi.mock('@/components/dots/Dot', () => ({
  Dot: ({ data }: { data: DotData }) => (
    <div>
      {[data.largeText ?? []].flat().map(t => (
        <p key={t}>{t}</p>
      ))}
      {data.media as ReactNode}
    </div>
  ),
}))
const { draw } = vi.hoisted(() => ({
  draw: vi.fn(async (_id: string, _diagram: string) => ({
    svg: '<svg></svg>',
  })),
}))
vi.mock('mermaid', () => ({ default: { initialize: vi.fn(), render: draw } }))

const student = {
  id: 's1',
  name: 'Asha',
  username: 'asha',
  yob: 2012,
  role: 'STUDENT',
  createdAt: '',
}
const band = (
  legacyKey: string,
  name: string,
  bandLabel: string,
  score?: number
): LensBand => ({
  legacyKey,
  band: name,
  bandLabel,
  guidance: `${bandLabel} note`,
  top3: name !== 'UNDER_RESEARCH',
  score,
})
const results = (score?: number) => [
  band('LINGUISTIC', 'UNDER_RESEARCH', 'Under Research'),
  band('MUSICAL', 'GREEN', 'Strong', score),
  band('SPATIAL', 'RED', 'Not yet dominant', score && 23),
]

const showsScores = [
  ['dashboard', Dashboard],
  ['stats', Stats],
  ['all strengths', AllStrengths],
  ['full profile', IntelligenceProfile],
  ['top strengths', TopStrengths],
  ['intelligence', Intelligence],
] as const
const usesStrengths = [
  ['plan overview', PlanOverview],
  ['learning styles', LearningStyles],
  ['careers overview', CareersOverview],
  ['skills', IntelligenceSkills],
  ['vocations', SkillsVocations],
  ['roles', NsqfRoles],
] as const

const open = (Page: ComponentType, forStudent = false) =>
  render(
    <StudentContext.Provider value={forStudent ? student : null}>
      <Page />
    </StudentContext.Provider>
  )
const drawn = () => draw.mock.calls.map(([, diagram]) => diagram).join('\n')

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(authService.getUser).mockReturnValue(student)
  vi.mocked(activitiesApi.fetchMyResponses).mockResolvedValue([])
  vi.mocked(activitiesApi.fetchIntelligences).mockResolvedValue({
    intelligences: { musical: 71, linguistic: 62, spatial: 53 },
  })
  vi.mocked(activitiesApi.fetchPhysical).mockResolvedValue({
    physical: { vision: 64 },
  })
})

const newScoring = (score?: number) => {
  const refused = new ApiError('Scores are not shown here', { status: 403 })
  vi.mocked(activitiesApi.fetchIntelligences).mockRejectedValue(refused)
  vi.mocked(activitiesApi.fetchPhysical).mockRejectedValue(refused)
  vi.mocked(educatorApi.fetchLensResults).mockResolvedValue({
    scoringModel: 'EVIDENCE_STEP',
    results: results(score),
  })
}

describe('new scoring', () => {
  it.each(showsScores)(
    '%s: bands, no chart, for a student',
    async (_n, Page) => {
      newScoring()
      open(Page)
      expect((await screen.findAllByText('Strong note'))[0]).toBeInTheDocument()
      expect(educatorApi.fetchLensResults).toHaveBeenCalledWith('s1')
      expect(draw).not.toHaveBeenCalled()
    }
  )

  it.each(showsScores)(
    '%s: number and band for a teacher',
    async (_n, Page) => {
      newScoring(77.3)
      open(Page, true)
      expect((await screen.findAllByText(/77 · Strong/))[0]).toBeInTheDocument()
      expect(activitiesApi.fetchIntelligences).not.toHaveBeenCalled()
    }
  )

  it.each(usesStrengths)('%s: uses only clear strengths', async (_n, Page) => {
    newScoring()
    open(Page)
    await waitFor(() => expect(draw).toHaveBeenCalled())
    expect(drawn()).not.toMatch(/Linguistic|Spatial/i)
  })

  it.each([...usesStrengths, ...showsScores.slice(4, 5)])(
    '%s: says so when no strength is clear yet',
    async (_n, Page) => {
      newScoring()
      vi.mocked(educatorApi.fetchLensResults).mockResolvedValue({
        scoringModel: 'EVIDENCE_STEP',
        results: results().slice(0, 1),
      })
      open(Page)
      expect(
        (await screen.findAllByText(/^No clear strengths yet/))[0]
      ).toBeInTheDocument()
      expect(draw).not.toHaveBeenCalled()
    }
  )

  it('explains that physical scores are hidden', async () => {
    newScoring()
    open(Physical)
    expect(
      (await screen.findAllByText(/^Physical scores are not shown/))[0]
    ).toBeInTheDocument()
  })

  it('shows one area as its band', async () => {
    newScoring()
    render(
      <Routes>
        <Route
          path='/pehachan/intelligence/:attribute'
          element={<Intelligence />}
        />
      </Routes>,
      { initialEntries: ['/pehachan/intelligence/musical'] }
    )
    expect((await screen.findAllByText('Strong note'))[0]).toBeInTheDocument()
    expect(screen.queryByText(/score is/)).toBeNull()
  })
})

describe('old scoring', () => {
  it.each([...showsScores, ...usesStrengths])(
    '%s: still draws the chart for a student',
    async (_n, Page) => {
      open(Page)
      if (Page === Stats) {
        expect((await screen.findAllByText('71'))[0]).toBeInTheDocument()
      } else {
        await waitFor(() => expect(draw).toHaveBeenCalled())
        // The roles chart names jobs, not intelligences
        if (Page !== NsqfRoles) expect(drawn()).toMatch(/Musical/i)
      }
      expect(educatorApi.fetchLensResults).not.toHaveBeenCalled()
    }
  )

  it('draws the chosen student for a teacher and refuses a parent', async () => {
    vi.mocked(educatorApi.fetchLensResults).mockResolvedValue({
      scoringModel: 'LEGACY_SUM',
      results: [band('MUSICAL', 'UNDER_RESEARCH', 'Under Research', 71)],
    })
    const teacher = open(Dashboard, true)
    await waitFor(() => expect(drawn()).toMatch(/Intelligence\{71\}/))
    teacher.unmount()

    vi.mocked(educatorApi.fetchLensResults).mockResolvedValue({
      scoringModel: 'LEGACY_SUM',
      results: [band('MUSICAL', 'UNDER_RESEARCH', 'Under Research')],
    })
    open(Dashboard, true)
    expect(
      (await screen.findAllByText(/not shown to parents/))[0]
    ).toBeInTheDocument()
  })
})
