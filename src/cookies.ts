export type CookieExpire = number | Date | string | null | undefined

const UNIT_SECONDS: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 }

function parseMaxAge(expire: CookieExpire): number | null {
  if (expire === null || expire === undefined) {
    return null
  }
  if (typeof expire === 'number') {
    return expire
  }
  if (expire instanceof Date) {
    return Math.floor((expire.getTime() - Date.now()) / 1000)
  }
  const matched = String(expire).trim().match(/^(\d+)\s*([smhd])$/i)
  if (!matched) {
    return null
  }
  return parseInt(matched[1], 10) * UNIT_SECONDS[matched[2].toLowerCase()]
}

function encode(value: unknown): string {
  return encodeURIComponent(String(value))
}

function decode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function hasDocument(): boolean {
  return typeof document !== 'undefined'
}

export function get(name: string): string | null {
  if (!name || !hasDocument()) {
    return null
  }
  const key = encode(String(name)).replace(/%(23|24|26|2B|5E|60|7C)/g, decodeURIComponent)
  const cookieList = document.cookie ? document.cookie.split('; ') : []
  for (const item of cookieList) {
    const at = item.indexOf('=')
    if (at < 0) {
      continue
    }
    const cookieName = item.slice(0, at)
    if (cookieName === String(name) || cookieName === key) {
      return decode(item.slice(at + 1))
    }
  }
  return null
}

export function set(name: string, value: unknown, expire?: CookieExpire): void {
  if (!name || !hasDocument()) {
    return
  }
  let cookie = `${encode(name)}=${encode(value ?? '')}; path=/`
  const maxAge = parseMaxAge(expire)
  if (maxAge !== null) {
    cookie += `; max-age=${maxAge}`
  }
  document.cookie = cookie
}

export function remove(name: string): void {
  if (!name || !hasDocument()) {
    return
  }
  document.cookie = `${encode(name)}=; path=/; max-age=-1`
}

export const cookies = { get, set, remove }

export default cookies
