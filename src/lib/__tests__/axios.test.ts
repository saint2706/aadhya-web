import { describe, it, expect } from 'vitest'
import { ApiError, axiosInstance } from '../axios'

describe('axiosInstance error preservation', () => {
  it('rejects with ApiError preserving HTTP status, code, and payload details', async () => {
    const handlers = (
      axiosInstance.interceptors.response as unknown as {
        handlers: Array<{ rejected: (err: unknown) => Promise<never> }>
      }
    ).handlers
    const rejectedHandler = handlers[0].rejected

    const error422 = {
      message: 'Request failed with status code 422',
      response: {
        status: 422,
        data: {
          status: 422,
          message: 'Assessment is incomplete; missing displayOrders: 12, 40',
          data: {
            code: 'INCOMPLETE',
            missingDisplayOrders: [12, 40],
          },
        },
      },
    }

    await expect(rejectedHandler(error422)).rejects.toMatchObject({
      name: 'ApiError',
      status: 422,
      code: 'INCOMPLETE',
      message: 'Assessment is incomplete; missing displayOrders: 12, 40',
      data: {
        code: 'INCOMPLETE',
        missingDisplayOrders: [12, 40],
      },
    })

    const caught = await rejectedHandler(error422).catch((e: unknown) => e)
    expect(caught).toBeInstanceOf(ApiError)
    expect(caught).toBeInstanceOf(Error)
  })
})
