import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import { render } from '../../test/utils'
import { authService } from '../../services/authService'
import Navigation from '../Navigation'

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

describe('Navigation', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    mockNavigate.mockClear()
  })

  it('renders Home link, Back button, and Settings control with expected attributes', () => {
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(false)
    render(<Navigation />)

    const homeLink = screen.getByRole('link', { name: /home/i })
    expect(homeLink).toHaveAttribute('href', '/')
    expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /settings/i })
    ).toBeInTheDocument()
  })

  it('does not render navigation on the login route', () => {
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true)
    const { container } = render(<Navigation />, {
      initialEntries: ['/login'],
    })

    expect(container.firstChild).toBeNull()
  })

  it('renders Pehachan link only when authenticated', () => {
    const authSpy = vi.spyOn(authService, 'isAuthenticated')

    authSpy.mockReturnValue(false)
    const { unmount } = render(<Navigation />)
    expect(
      screen.queryByRole('link', { name: /pehachan/i })
    ).not.toBeInTheDocument()
    unmount()

    authSpy.mockReturnValue(true)
    render(<Navigation />)
    const pehchanLink = screen.getByRole('link', { name: /pehachan/i })
    expect(pehchanLink).toHaveAttribute('href', '/pehachan')
  })

  it('navigates back when Back button is clicked', () => {
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(false)
    render(<Navigation />)

    fireEvent.click(screen.getByRole('button', { name: /back/i }))
    expect(mockNavigate).toHaveBeenCalledWith(-1)
  })
})
