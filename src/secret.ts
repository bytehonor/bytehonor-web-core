import md5 from 'js-md5'
import { cookies } from './cookies'

export interface SecretOptions {
  terminal: string
  separator?: string
  tokenCookieName?: string
  tokenProvider?: () => string | null
}

export interface Secret {
  terminal(): string
  sign(path: string, time: number | string, token: string): string
  temp(time: number | string): string
  get(time: number | string): string
}

export function createSecret(options: SecretOptions): Secret {
  const {
    terminal,
    separator = '&',
    tokenCookieName = 'Api-Token',
    tokenProvider,
  } = options

  return {
    terminal() {
      return terminal
    },
    sign(path: string, time: number | string, token: string) {
      let cleanPath = path
      const at = cleanPath.indexOf('?')
      if (at > 0) {
        cleanPath = cleanPath.substring(0, at)
      }
      return md5(`${cleanPath}${separator}${time}${separator}${token}`)
    },
    temp(time: number | string) {
      return md5(`${terminal}${separator}${time}`)
    },
    get(time: number | string) {
      const token = tokenProvider ? tokenProvider() : cookies.get(tokenCookieName)
      return token || this.temp(time)
    },
  }
}
