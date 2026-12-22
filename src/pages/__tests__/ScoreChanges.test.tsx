import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { render } from '@/test/utils'
import AdminRoute from '@/components/auth/AdminRoute'
import ScoreChanges from '@/pages/admin/ScoreChanges'
import { adminApi } from '@/services/adminApi'
import { authService } from '@/services/authService'

vi.mock('@/services/adminApi')
vi.mock('@/services/authService')

const request = {
  id: 'r1',
  personId: 's1',
  intelligence: 'mus',
  currentValue: 52.1,
  requestedValue: 80,
  reason: 'Plays in the school band',
  requestedBy: 't1',
  requestedAt: '2026-12-20T10:00:00Z',
  status: 'PENDING' as const,
  appliedBy: null,
  rejectedReason: null,
}
const signInAs = (role: string) => {
  vi.mocked(authService.isAuthenticated).mockReturnValue(true)
  vi.mocked(authService.getUser).mockReturnValue({
    id: 'a1',
    name: 'Admin',
    username: 'admin',
    yob: 1990,
    role,
  })
}

const openStudent = async () => {
  const user = userEvent.setup()
  render(<ScoreChanges />)
  await screen.findByRole('option', { name: 'Asha (asha)' })
  await user.selectOptions(screen.getByLabelText('Student'), 's1')
  await screen.findAllByText('Musical')
  return user
}

describe('ScoreChanges', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    window.history.pushState({}, '', '/')
    signInAs('URF_ADMIN')
    vi.mocked(adminApi.fetchPersons).mockResolvedValue([
      { id: 's1', name: 'Asha', username: 'asha', role: 'STUDENT' },
      { id: 't1', name: 'Ravi', username: 'ravi', role: 'TEACHER' },
    ])
    vi.mocked(adminApi.fetchScoreChanges).mockResolvedValue([request])
  })

  it('asks for the password each time and clears it after a wrong one', async () => {
    vi.mocked(adminApi.applyScoreChange)
      .mockRejectedValueOnce(new Error('Password is incorrect'))
      .mockResolvedValueOnce()
    const user = await openStudent()

    await user.click(screen.getByRole('button', { name: 'Apply' }))
    const password = screen.getByLabelText<HTMLInputElement>('Your password')
    expect(password.type).toBe('password')

    await user.click(screen.getByRole('button', { name: 'Apply' }))
    expect(adminApi.applyScoreChange).not.toHaveBeenCalled()

    await user.type(password, 'wrong')
    await user.click(screen.getByRole('button', { name: 'Apply' }))
    expect((await screen.findByRole('alert')).textContent).toBe(
      'Password is incorrect'
    )
    expect(password.value).toBe('')

    await user.type(password, 'right')
    await user.click(screen.getByRole('button', { name: 'Apply' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(adminApi.applyScoreChange).toHaveBeenLastCalledWith('r1', 'right')

    await user.click(screen.getByRole('button', { name: 'Apply' }))
    expect(screen.getByLabelText<HTMLInputElement>('Your password').value).toBe(
      ''
    )
  })

  it('lets only a second administrator confirm', async () => {
    vi.mocked(adminApi.fetchScoreChanges).mockResolvedValue([
      { ...request, id: 'mine', status: 'CONFIRM_NEEDED', appliedBy: 'a1' },
      { ...request, id: 'other', status: 'CONFIRM_NEEDED', appliedBy: 'a2' },
    ])
    const user = await openStudent()
    screen.getByText('Another administrator must confirm')
    await user.click(screen.getByRole('button', { name: 'Confirm' }))
    await user.type(screen.getByLabelText('Your password'), 'right')
    await user.click(screen.getByRole('button', { name: 'Confirm' }))
    await waitFor(() =>
      expect(adminApi.confirmScoreChange).toHaveBeenCalledWith('other', 'right')
    )
  })

  it('rejects with a reason and no password', async () => {
    const user = await openStudent()
    await user.click(screen.getByRole('button', { name: 'Reject' }))
    expect(screen.queryByLabelText('Your password')).toBeNull()
    await user.type(screen.getByLabelText('Reason (optional)'), 'No evidence')
    await user.click(screen.getByRole('button', { name: 'Reject' }))
    await waitFor(() =>
      expect(adminApi.rejectScoreChange).toHaveBeenCalledWith(
        'r1',
        'No evidence'
      )
    )
  })

  it.each([
    ['URF_ADMIN', 'admin page'],
    ['TEACHER', 'home page'],
  ])('AdminRoute sends %s to the %s', (role, text) => {
    signInAs(role)
    window.history.pushState({}, '', '/admin/score-changes')
    render(
      <Routes>
        <Route
          path='/admin/score-changes'
          element={<AdminRoute>admin page</AdminRoute>}
        />
        <Route path='/' element='home page' />
      </Routes>
    )
    expect(screen.getByText(text)).toBeTruthy()
  })
})
