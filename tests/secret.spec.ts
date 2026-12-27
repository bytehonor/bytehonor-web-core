import { beforeEach, describe, expect, it } from 'vitest'
import md5 from 'js-md5'
import { cookies, createSecret } from '../src'

function clearCookies() {
  for (const item of document.cookie ? document.cookie.split('; ') : []) {
    const name = item.split('=')[0]
    if (name) {
      document.cookie = `${name}=; path=/; max-age=-1`
    }
  }
}

describe('createSecret', () => {
  beforeEach(() => {
    clearCookies()
  })

  it('creates terminal-specific secret helper', () => {
    const secret = createSecret({ terminal: 'planck' })
    expect(secret.terminal()).toBe('planck')
    expect(secret.temp(1700000000000)).toBe(md5('planck&1700000000000'))
  })

  it('signs path without query string', () => {
    const secret = createSecret({ terminal: 'gauss' })
    expect(secret.sign('/sms/asset/list?a=1&b=2', 1700000000000, 'tok')).toBe(
      md5('/sms/asset/list&1700000000000&tok'),
    )
  })

  it('reads token from cookie and falls back to temp token', () => {
    const secret = createSecret({ terminal: 'gauss' })
    expect(secret.get(1700000000000)).toBe(secret.temp(1700000000000))
    cookies.set('Api-Token', 'cookie-token')
    expect(secret.get(1700000000000)).toBe('cookie-token')
  })

  it('supports custom cookie name, separator and token provider', () => {
    const customName = createSecret({ terminal: 'gauss', tokenCookieName: 'My-Token' })
    cookies.set('My-Token', 'custom-token')
    expect(customName.get(1)).toBe('custom-token')

    const customSeparator = createSecret({
      terminal: 'gauss',
      separator: '|',
      tokenProvider: () => 'provided-token',
    })
    expect(customSeparator.temp(10)).toBe(md5('gauss|10'))
    expect(customSeparator.sign('/x', 10, 'provided-token')).toBe(md5('/x|10|provided-token'))
    expect(customSeparator.get(10)).toBe('provided-token')
  })
})
