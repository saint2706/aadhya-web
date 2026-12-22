import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'
import { render } from '@/test/utils'
import StudentGate from '@/components/auth/StudentGate'
import { useChosenStudent } from '@/contexts/StudentContext'
import { authService } from '@/services/authService'
import { educatorApi } from '@/services/educatorApi'

vi.mock('@/services/authService')
vi.mock('@/services/educatorApi')

const Inside = () => <p>page for {useChosenStudent()?.name ?? 'yourself'}</p>
const student = (id: string, name: string, hasAccess: boolean) => ({
  id,
  name,
  username: id,
  yob: 2012,
  role: 'STUDENT',
  createdAt: '',
  hasAccess,
})

const open = (role: string, answering = true) => {
  vi.mocked(authService.getUser).mockReturnValue({
    id: 'u1',
    name: 'Ravi',
    username: 'ravi',
    yob: 1990,
    role,
  })
  return render(
    <StudentGate answering={answering}>
      <Inside />
    </StudentGate>
  )
}

describe('StudentGate', () => {
  beforeEach(() => {
    sessionStorage.clear()
    vi.mocked(educatorApi.fetchMyChildren).mockResolvedValue([
      student('s1', 'Asha', true),
      student('s2', 'Old link', false),
    ])
    vi.mocked(educatorApi.fetchLensResults).mockResolvedValue({
      scoringModel: 'LEGACY_SUM',
      results: [],
    })
  })

  it.each(['TEACHER', 'FACILITATOR', 'PARENT'])(
    'makes a %s choose a student with access, and remembers the choice',
    async role => {
      const first = open(role)
      fireEvent.click(await screen.findByRole('button', { name: /Asha/ }))
      expect(screen.getByText('page for Asha')).toBeVisible()
      expect(
        await screen.findByText(/replaces any answer already saved/)
      ).toBeVisible()
      first.unmount()

      open(role)
      expect(await screen.findByText('page for Asha')).toBeVisible()
      fireEvent.click(screen.getByRole('button', { name: 'Change student' }))
      expect(screen.queryByText(/Old link/)).toBeNull()
      expect(screen.queryByText(/page for/)).toBeNull()
    }
  )

  it.each(['STUDENT', 'URF_ADMIN'])('lets a %s straight in', role => {
    open(role)
    expect(screen.getByText('page for yourself')).toBeVisible()
  })

  it('stops an employer on the questions and the scores', () => {
    const answer = open('EMPLOYER')
    expect(screen.queryByText(/page for/)).toBeNull()
    answer.unmount()
    open('EMPLOYER', false)
    expect(screen.queryByText(/page for/)).toBeNull()
    expect(screen.getByText('Not open to employers')).toBeVisible()
  })
})
