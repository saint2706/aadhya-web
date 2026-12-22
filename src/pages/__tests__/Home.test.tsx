import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import { render } from '../../test/utils'
import Home from '../person/Home'
import { assessmentsApi } from '../../services/assessmentsApi'

vi.mock('../../services/assessmentsApi', () => ({
  assessmentsApi: {
    fetchAssessments: vi.fn(),
  },
}))

describe('Home Page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('displays loading indicator while fetching assessments', () => {
    vi.mocked(assessmentsApi.fetchAssessments).mockImplementation(
      () => new Promise(() => {})
    )
    render(<Home />)

    expect(screen.getByRole('status')).toHaveTextContent(/loading assessments/i)
  })

  it('renders Vision Showcase and loaded assessments from API', async () => {
    vi.mocked(assessmentsApi.fetchAssessments).mockResolvedValueOnce([
      {
        id: 'assess-1',
        name: 'Multiple Intelligences',
        description: 'Explore eight intelligences',
        introduction: 'MI Intro',
        conclusion: 'Done',
      },
    ])

    render(<Home />)

    await waitFor(() => {
      expect(assessmentsApi.fetchAssessments).toHaveBeenCalledTimes(1)
    })
    expect(screen.getByLabelText('Vision Showcase')).toBeInTheDocument()
    expect(screen.getByLabelText('Multiple Intelligences')).toBeInTheDocument()
  })

  it('renders error alert when loading assessments fails', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(assessmentsApi.fetchAssessments).mockRejectedValueOnce(
      new Error('Network error')
    )

    render(<Home />)

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        /failed to load assessments/i
      )
    })
    consoleSpy.mockRestore()
  })

  it('renders main layout with header and footer controls', async () => {
    vi.mocked(assessmentsApi.fetchAssessments).mockResolvedValueOnce([])
    render(<Home />)

    await waitFor(() => {
      expect(screen.getByLabelText('Vision Showcase')).toBeInTheDocument()
    })
    expect(
      screen.getByRole('main', { name: 'Assessments' })
    ).toBeInTheDocument()
    expect(screen.getByText('Explore')).toBeInTheDocument()
  })
})
