import { describe, expect, it, vi } from 'vitest'
import type { AxiosRequestConfig } from 'axios'
import { createRequest, createSecret } from '../src'

function createFakeAdapter(response: any, captured?: { config?: any }) {
  return async (config: any) => {
    if (captured) {
      captured.config = config
    }
    if (response instanceof Error) {
      throw response
    }
    return {
      data: response,
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }
  }
}

describe('createRequest', () => {
  const createSecretForTest = () =>
    createSecret({ terminal: 'gauss', tokenProvider: () => 'fixed-token' })

  it('injects security headers and unwraps data', async () => {
    const secret = createSecretForTest()
    const request = createRequest({
      baseURL: 'https://api.example.com',
      secret,
    })
    const captured: { config?: any } = {}
    request.defaults.adapter = createFakeAdapter({ code: 0, data: { ok: true } }, captured)

    const result = await request.get<{ ok: boolean }>('/sms/asset/list?type=1')
    expect(result).toEqual({ ok: true })

    const config = captured.config
    expect(config.baseURL).toBe('https://api.example.com')
    expect(config.headers.get('X-Api-Terminal')).toBe('gauss')
    expect(config.headers.get('X-Api-Token')).toBe('fixed-token')
    const time = config.headers.get('X-Api-Time')
    expect(time).toBeTruthy()
    expect(config.headers.get('X-Api-Sign')).toBe(
      secret.sign('/sms/asset/list?type=1', tunnelTime(time), 'fixed-token'),
    )
  })

  it('calls onUnauthorized when response code is 1001', async () => {
    const onUnauthorized = vi.fn()
    const request = createRequest({
      baseURL: 'https://api.example.com',
      secret: createSecretForTest(),
      onUnauthorized,
    })
    request.defaults.adapter = createFakeAdapter({ code: 1001, message: 'token expired', data: null })

    await expect(request.get('/x')).rejects.toBe('token expired')
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
  })

  it('rejects with message for other non-zero codes and supports custom codes', async () => {
    const request = createRequest({
      baseURL: 'https://api.example.com',
      secret: createSecretForTest(),
      successCode: 200,
      unauthorizedCode: 401,
    })
    request.defaults.adapter = createFakeAdapter({ code: 401, message: 'unauthorized', data: null })
    await expect(request.get('/x')).rejects.toBe('unauthorized')

    request.defaults.adapter = createFakeAdapter({ code: 500, message: 'server error', data: null })
    await expect(request.get('/x')).rejects.toBe('server error')

    request.defaults.adapter = createFakeAdapter({ code: 200, data: [1, 2] })
    await expect(request.get('/x')).resolves.toEqual([1, 2])
  })

  it('passes through network errors', async () => {
    const request = createRequest({
      baseURL: 'https://api.example.com',
      secret: createSecretForTest(),
    })
    request.defaults.adapter = createFakeAdapter(new Error('network down'))
    await expect(request.get('/x')).rejects.toThrow('network down')
  })

  it('supports custom headers', async () => {
    const request = createRequest({
      baseURL: 'https://api.example.com',
      secret: createSecretForTest(),
      timeout: 3000,
      headers: { 'X-Trace': 'abc' },
    })
    const captured: { config?: any } = {}
    request.defaults.adapter = createFakeAdapter({ code: 0, data: 1 }, captured)
    await request.get('/x')
    expect(captured.config.headers.get('X-Trace')).toBe('abc')
    expect(Number(captured.config.timeout)).toBe(3000)
  })
})

function tunnelTime(time: string | number | null): string {
  return String(time)
}

// Make sure AxiosRequestConfig is used so declaration output stays stable.
export type _RequestConfig = AxiosRequestConfig
