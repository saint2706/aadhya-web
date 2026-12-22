import { describe, it, expect, vi, beforeEach } from 'vitest'
import { Route, Routes } from 'react-router-dom'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '../../../test/utils'
import LoginForm from '../LoginForm'
import { authService } from '../../../services/authService'

vi.mock('../../../services/authService', () => ({
  authService: {
    login: vi.fn(),
    getUser: vi.fn(() => ({ role: 'educator' })),
  },
}))

describe('LoginForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders login form with translated heading and all fields', () => {
    render(<LoginForm />)

    expect(
      screen.getByRole('heading', { name: /^login$/i })
    ).toBeInTheDocument()
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/remember me/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument()
  })

  it('shows validation errors for empty fields', async () => {
    const user = userEvent.setup()
    render(<LoginForm />)

    const submitButton = screen.getByRole('button', { name: /login/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/username is required/i)).toBeInTheDocument()
      expect(
        screen.getByText(/password must be at least 6 characters/i)
      ).toBeInTheDocument()
    })
  })

  it('shows validation error for short password', async () => {
    const user = userEvent.setup()
    render(<LoginForm />)

    const usernameInput = screen.getByLabelText(/username/i)
    const passwordInput = screen.getByLabelText(/password/i)
    const submitButton = screen.getByRole('button', { name: /login/i })

    await user.type(usernameInput, 'educator1')
    await user.type(passwordInput, '123')
    await user.click(submitButton)

    await waitFor(() => {
      expect(
        screen.getByText(/password must be at least 6 characters/i)
      ).toBeInTheDocument()
    })
  })

  it.each(['TEACHER', 'FACILITATOR', 'educator'])(
    'submits valid credentials and navigates %s to dashboard',
    async role => {
      const user = userEvent.setup()
      vi.mocked(authService.login).mockResolvedValueOnce({} as never)
      vi.mocked(authService.getUser).mockReturnValueOnce({
        id: 'u1',
        name: 'Educator',
        yob: 1990,
        username: 'educator1',
        role,
      })

      render(
        <Routes>
          <Route path='/login' element={<LoginForm />} />
          <Route path='/dashboard' element={<div>Educator Dashboard</div>} />
        </Routes>,
        { initialEntries: ['/login'] }
      )

      await user.type(screen.getByLabelText(/username/i), 'educator1')
      await user.type(screen.getByLabelText(/password/i), 'password123')
      await user.click(screen.getByLabelText(/remember me/i))
      await user.click(screen.getByRole('button', { name: /login/i }))

      await waitFor(() => {
        expect(authService.login).toHaveBeenCalledWith(
          'educator1',
          'password123'
        )
        expect(screen.getByText('Educator Dashboard')).toBeInTheDocument()
      })
    }
  )

  it('alerts error message when login fails', async () => {
    const user = userEvent.setup()
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(authService.login).mockRejectedValueOnce(
      new Error('Invalid credentials')
    )

    render(<LoginForm />)

    await user.type(screen.getByLabelText(/username/i), 'educator1')
    await user.type(screen.getByLabelText(/password/i), 'wrongpass')
    await user.click(screen.getByRole('button', { name: /login/i }))

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith('Invalid credentials')
    })

    alertSpy.mockRestore()
    consoleSpy.mockRestore()
  })
})
