import { describe, expect, it } from 'vitest'
import { formatTime, parseTime, touchAtShort, touchTime, tradeTime } from '../src'

describe('parseTime', () => {
  it('formats Date values', () => {
    const date = new Date(2026, 0, 2, 3, 4, 5)
    expect(parseTime(date, '{y}-{m}-{d} {h}:{i}:{s}')).toBe('2026-01-02 03:04:05')
    expect(parseTime(date)).toBe('2026-01-02 03:04:05')
  })

  it('supports second and millisecond timestamps', () => {
    const date = new Date(2026, 11, 27, 16, 30, 0)
    const seconds = Math.floor(date.getTime() / 1000)
    expect(parseTime(seconds, '{y}-{m}-{d} {h}:{i}:{s}')).toBe('2026-12-27 16:30:00')
    expect(parseTime(date.getTime(), '{y}-{m}-{d} {h}:{i}:{s}')).toBe('2026-12-27 16:30:00')
  })

  it('returns empty string for invalid or empty input', () => {
    expect(parseTime('')).toBe('')
    expect(parseTime(null)).toBe('')
    expect(parseTime(undefined)).toBe('')
    expect(parseTime('not-a-date')).toBe('')
  })

  it('supports weekday token', () => {
    const date = new Date(2026, 11, 27)
    expect(parseTime(date, '{y}-{m}-{d} 星期{a}')).toBe('2026-12-27 星期日')
  })
})

describe('preset formatters', () => {
  const date = new Date(2026, 11, 27, 16, 5, 9)
  it('touchTime / tradeTime', () => {
    expect(touchTime(date)).toBe('2026-12-27 16:05')
    expect(tradeTime(date)).toBe('2026-12-27 16:05')
  })
  it('touchAtShort', () => {
    expect(touchAtShort(date)).toBe('12-27 16:05')
  })
})

describe('formatTime', () => {
  it('returns relative labels', () => {
    expect(formatTime(new Date())).toBe('刚刚')
    expect(formatTime(new Date(Date.now() - 90 * 1000))).toBe('2分钟前')
    expect(formatTime(new Date(Date.now() - 2 * 3600 * 1000))).toBe('2小时前')
  })

  it('supports custom format when older than 4 hours', () => {
    const date = new Date(2026, 0, 2, 3, 4, 5)
    expect(formatTime(date.getTime(), '{y}/{m}/{d}')).toBe('2026/01/02')
  })

  it('returns empty string for empty input', () => {
    expect(formatTime(null)).toBe('')
    expect(formatTime('')).toBe('')
  })
})
