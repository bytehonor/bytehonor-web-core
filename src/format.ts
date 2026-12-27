export type TimeValue = Date | string | number | null | undefined

const FORMAT_DEF = '{y}-{m}-{d} {h}:{i}:{s}'
const HOURS_1 = 3600
const HOURS_4 = 3600 * 4

function padValue(value: number): string {
  return value < 10 ? `0${value}` : String(value)
}

/**
 * Parse a time value into a formatted string.
 * Supports 10-digit second timestamps and 13-digit millisecond timestamps.
 */
export function parseTime(time: TimeValue, cFormat?: string): string {
  if (time === null || time === undefined || time === '') {
    return ''
  }
  const format = cFormat || FORMAT_DEF
  let date: Date
  if (time instanceof Date) {
    date = time
  } else {
    let value: string | number = time
    if (typeof value === 'string' && /^[0-9]+$/.test(value)) {
      value = parseInt(value, 10)
    }
    if (typeof value === 'number' && value.toString().length === 10) {
      value = value * 1000
    }
    date = new Date(value)
  }
  if (Number.isNaN(date.getTime())) {
    return ''
  }
  const formatObj: Record<string, number> = {
    y: date.getFullYear(),
    m: date.getMonth() + 1,
    d: date.getDate(),
    h: date.getHours(),
    i: date.getMinutes(),
    s: date.getSeconds(),
    a: date.getDay(),
  }
  return format.replace(/{(y|m|d|h|i|s|a)+}/g, (result, key) => {
    let value: string | number = formatObj[key]
    if (key === 'a') {
      return ['日', '一', '二', '三', '四', '五', '六'][value as number]
    }
    if (result.length > 0 && (value as number) < 10) {
      value = padValue(value as number)
    }
    return String(value || 0)
  })
}

export function formatTime(time: TimeValue, option?: string): string {
  if (time === null || time === undefined || time === '') {
    return ''
  }
  let timestamp: number
  if (String(time).length === 10) {
    timestamp = parseInt(String(time), 10) * 1000
  } else {
    timestamp = time instanceof Date ? time.getTime() : +time
  }
  const d = new Date(timestamp)
  if (Number.isNaN(d.getTime())) {
    return ''
  }
  const diff = (Date.now() - d.getTime()) / 1000
  if (diff < 30) {
    return '刚刚'
  }
  if (diff < HOURS_1) {
    return `${Math.ceil(diff / 60)}分钟前`
  }
  if (diff < HOURS_4) {
    return `${Math.ceil(diff / HOURS_1)}小时前`
  }
  if (option) {
    return parseTime(timestamp, option)
  }
  return (
    `${d.getMonth() + 1}月${d.getDate()}日` +
    `${d.getHours()}时${d.getMinutes()}分`
  )
}

export function touchTime(time: TimeValue): string {
  return parseTime(time, '{y}-{m}-{d} {h}:{i}')
}

export function touchAtShort(time: TimeValue): string {
  return parseTime(time, '{m}-{d} {h}:{i}')
}

export function tradeTime(time: TimeValue): string {
  return parseTime(time, '{y}-{m}-{d} {h}:{i}')
}
