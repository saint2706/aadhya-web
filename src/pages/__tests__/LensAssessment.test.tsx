import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LensAssessment from '../person/LensAssessment'
import { ApiError } from '@/lib/axios'
import { lensApi } from '@/services/lensApi'
import { render } from '@/test/utils'

vi.mock('@/services/authService', () => ({
  authService: {
    getUser: vi.fn(() => ({
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Educator',
      yob: 1990,
      username: 'educator1',
      role: 'educator',
    })),
  },
}))

vi.mock('@/services/lensApi', () => ({
  lensApi: {
    fetchInstrument: vi.fn(),
    startAssessment: vi.fn(),
    submitAnswer: vi.fn(),
    completeAssessment: vi.fn(),
    fetchAssessment: vi.fn(),
  },
}))

describe('LensAssessment Page Vertical Slice', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(lensApi.fetchInstrument).mockResolvedValue({
      instrument: {
        code: 'EBA_OBS',
        version: '1.0.0',
        respondentType: 'OBSERVER',
        name: { en: 'EBA Observer' },
        languages: ['en', 'mr', 'kok'],
        itemsPerScreen: 8,
        format: 'TEXT',
        stages: ['Secondary'],
        maxPointsPerDomain: 40,
      },
      language: 'en',
      requestedLocale: 'en',
      domains: [{ code: 'N', name: 'Naturalist' }],
      responseScale: [
        { code: 1, points: 5, label: 'Completely agree' },
        { code: 5, points: 0, label: 'Completely disagree' },
      ],
      bands: [],
      items: [
        {
          itemKey: 'EBA_N_1',
          domainCode: 'N',
          ebaAnchor: 'BIODIVERSITY',
          displayOrder: 8,
          text: 'Notices plants and creatures',
        },
      ],
    })
  })

  it('rejects 00000 serial Student ID before sending API request', async () => {
    const user = userEvent.setup()
    render(<LensAssessment />)

    await user.type(
      screen.getByLabelText(/project o student id/i),
      'GA-05-DEM-00000-0'
    )
    await user.click(
      screen.getByRole('button', { name: /start lens assessment/i })
    )

    expect(screen.getByRole('alert')).toHaveTextContent(/00000/i)
    expect(lensApi.startAssessment).not.toHaveBeenCalled()
  })

  it('runs start -> answer -> incomplete 422 -> complete server scoring flow', async () => {
    const user = userEvent.setup()
    vi.mocked(lensApi.startAssessment).mockResolvedValueOnce({
      id: '660e8400-e29b-41d4-a716-446655440001',
      instrumentCode: 'EBA_OBS',
      instrumentVersion: '1.0.0',
      subjectPersonId: '550e8400-e29b-41d4-a716-446655440000',
      respondentRole: 'TEACHER',
      observerCode: 'T-A',
      language: 'en',
      status: 'in_progress',
      answers: {},
    })
    vi.mocked(lensApi.submitAnswer).mockResolvedValueOnce({
      assessmentId: '660e8400-e29b-41d4-a716-446655440001',
      itemKey: 'EBA_N_1',
      responseCode: 1,
      answeredCount: 1,
      totalItems: 1,
    })
    vi.mocked(lensApi.completeAssessment)
      .mockRejectedValueOnce(
        new ApiError('Assessment is incomplete', {
          status: 422,
          code: 'INCOMPLETE',
          data: { code: 'INCOMPLETE', missingDisplayOrders: [8] },
        })
      )
      .mockResolvedValueOnce({
        assessmentId: '660e8400-e29b-41d4-a716-446655440001',
        status: 'completed',
        completedAt: '2026-12-08T10:00:00Z',
        scoring: {
          instrument: 'EBA_OBS@1.0.0',
          scoringRuleVersion: 'ZERO_FLOOR_V1',
          maxPointsPerDomain: 40,
          domains: [
            {
              code: 'N',
              points: 36,
              maxPoints: 40,
              pct: 90,
              avgCode: 1.5,
              band: 'GREEN',
              rank: 1,
              inTop3: true,
              answeredCount: 8,
              totalItems: 8,
            },
          ],
          top3: ['N'],
          top3Tie: false,
          skippedCount: 0,
          missingDisplayOrders: [],
        },
      })

    render(<LensAssessment />)

    await user.type(
      screen.getByLabelText(/project o student id/i),
      'GA-05-DEM-00107-1'
    )
    await user.click(
      screen.getByRole('button', { name: /start lens assessment/i })
    )

    await waitFor(() => {
      expect(screen.getByText(/8\. notices plants/i)).toBeInTheDocument()
    })

    await user.click(
      screen.getByRole('button', { name: /complete assessment/i })
    )
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        /missing statements: 8/i
      )
    })

    await user.click(screen.getByRole('button', { name: /completely agree/i }))
    await user.click(
      screen.getByRole('button', { name: /complete assessment/i })
    )

    await waitFor(() => {
      expect(screen.getByText(/top 3 intelligences: n/i)).toBeInTheDocument()
      expect(screen.getByText(/36\/40 \(90%\) GREEN/i)).toBeInTheDocument()
    })
  })

  it('shows bands without numbers when the server withholds them', async () => {
    const user = userEvent.setup()
    vi.mocked(lensApi.startAssessment).mockResolvedValueOnce({
      id: '660e8400-e29b-41d4-a716-446655440001',
      instrumentCode: 'EBA_OBS',
      instrumentVersion: '1.0.0',
      subjectPersonId: '550e8400-e29b-41d4-a716-446655440000',
      respondentRole: 'PARENT',
      observerCode: 'P-1',
      language: 'en',
      status: 'in_progress',
      answers: {},
    })
    vi.mocked(lensApi.completeAssessment).mockResolvedValueOnce({
      assessmentId: '660e8400-e29b-41d4-a716-446655440001',
      status: 'completed',
      completedAt: '2026-12-22T10:00:00Z',
      scoring: {
        instrument: 'EBA_OBS@1.0.0',
        domains: [{ code: 'N', band: 'GREEN' }],
      },
    })

    render(<LensAssessment />)
    await user.click(
      screen.getByRole('button', { name: /start lens assessment/i })
    )
    await user.click(
      await screen.findByRole('button', { name: /complete assessment/i })
    )

    expect(await screen.findByText('GREEN')).toBeInTheDocument()
    expect(screen.queryByText(/undefined|%|#|top 3/i)).not.toBeInTheDocument()
  })
})
