import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cookies } from '../src'

function clearCookies() {
  for (const item of document.cookie ? document.cookie.split('; ') : []) {
    const name = item.split('=')[0]
    if (name) {
      document.cookie = `${name}=; path=/; max-age=-1`
    }
  }
}

describe('cookies', () => {
  beforeEach(() => {
    clearCookies()
  })

  it('sets, reads and removes cookies', () => {
    cookies.set('Api-Uuid', 'uuid-value')
    expect(cookies.get('Api-Uuid')).toBe('uuid-value')
    expect(cookies.get('missing')).toBeNull()
    cookies.remove('Api-Uuid')
    expect(cookies.get('Api-Uuid')).toBeNull()
  })

  it('encodes special characters', () => {
    cookies.set('token', 'a b/c=d&e')
    expect(cookies.get('token')).toBe('a b/c=d&e')
  })

  it('supports relative day/hour units, numbers and Date', () => {
    const setter = vi.spyOn(document, 'cookie', 'set')
    cookies.set('day-cookie', '1', '3D')
    expect(setter).toHaveBeenCalledWith(expect.stringContaining('max-age=259200'))
    setter.mockRestore()
    cookies.set('hour-cookie', '1', '4h')
    expect(cookies.get('hour-cookie')).toBe('1')
    cookies.set('number-cookie', '1', 60)
    expect(cookies.get('number-cookie')).toBe('1')
    cookies.set('date-cookie', '1', new Date(Date.now() + 60_000))
    expect(cookies.get('date-cookie')).toBe('1')
  })
})
