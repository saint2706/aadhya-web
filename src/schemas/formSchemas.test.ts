import { describe, expect, it } from 'vitest'
import { contactFormSchema, loginFormSchema } from './formSchemas'

describe('formSchemas', () => {
  it('validates loginFormSchema with username and password', () => {
    expect(
      loginFormSchema.safeParse({
        username: 'educator1',
        password: 'password123',
      }).success
    ).toBe(true)

    expect(
      loginFormSchema.safeParse({
        username: '',
        password: '123',
      }).success
    ).toBe(false)
  })

  it('validates contactFormSchema with required fields', () => {
    expect(
      contactFormSchema.safeParse({
        name: 'Asha',
        email: 'asha@example.com',
        subject: 'Question about Lens',
        message: 'Can you share more details on the assessment?',
      }).success
    ).toBe(true)

    expect(
      contactFormSchema.safeParse({
        name: 'A',
        email: 'bad',
        subject: 'Hi',
        message: 'Short',
      }).success
    ).toBe(false)
  })
})
