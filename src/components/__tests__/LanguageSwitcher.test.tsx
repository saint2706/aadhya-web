import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import i18n from '../../i18n'
import { render } from '../../test/utils'
import LanguageSwitcher from '../LanguageSwitcher'

describe('LanguageSwitcher', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    i18n.changeLanguage('en')
    document.documentElement.lang = 'en'
  })

  it('renders translated language switcher title and description', () => {
    render(<LanguageSwitcher />)

    expect(
      screen.getAllByRole('heading', { name: /language switcher/i }).length
    ).toBeGreaterThanOrEqual(1)
    expect(
      screen.getAllByText(/switch between different languages/i).length
    ).toBeGreaterThanOrEqual(1)
  })

  it('displays all four supported UI language options', () => {
    render(<LanguageSwitcher />)

    expect(screen.getByText('English')).toBeInTheDocument()
    expect(screen.getByText('Español')).toBeInTheDocument()
    expect(screen.getByText('Français')).toBeInTheDocument()
    expect(screen.getByText('हिन्दी')).toBeInTheDocument()
  })

  it('calls changeLanguage and updates document.documentElement.lang when clicked', () => {
    const spy = vi.spyOn(i18n, 'changeLanguage')
    render(<LanguageSwitcher />)

    fireEvent.click(screen.getByText('Español'))

    expect(spy).toHaveBeenCalledWith('es')
    expect(document.documentElement.lang).toBe('es')
  })
})
