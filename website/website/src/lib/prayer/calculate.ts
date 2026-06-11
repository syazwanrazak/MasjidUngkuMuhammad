import type { ApiPrayerDay } from './api'
import type { PrayerTime } from '@/types'

const PRAYER_META: Record<string, { malay: string; arabic: string; isPassive?: boolean }> = {
  fajr:    { malay: 'Subuh',   arabic: 'الفجر' },
  syuruk:  { malay: 'Syuruk',  arabic: 'الشروق', isPassive: true },
  dhuhr:   { malay: 'Zohor',   arabic: 'الظهر' },
  asr:     { malay: 'Asar',    arabic: 'العصر' },
  maghrib: { malay: 'Maghrib', arabic: 'المغرب' },
  isha:    { malay: 'Isyak',   arabic: 'العشاء' },
}

const PRAYER_ORDER = ['fajr', 'syuruk', 'dhuhr', 'asr', 'maghrib', 'isha'] as const

export function parsePrayerDay(day: ApiPrayerDay): PrayerTime[] {
  return PRAYER_ORDER.map(id => ({
    id,
    name: id.charAt(0).toUpperCase() + id.slice(1),
    malay:    PRAYER_META[id].malay,
    arabic:   PRAYER_META[id].arabic,
    time:     new Date(day[id] * 1000),
    isPassive: PRAYER_META[id].isPassive,
  }))
}

export function getCurrentAndNext(prayers: PrayerTime[]): {
  current: PrayerTime
  next: PrayerTime
  untilNextMs: number
} {
  const now = new Date()
  const active = prayers.filter(p => !p.isPassive)
  let current = active[active.length - 1]
  let next = active[0]
  let untilNextMs = Infinity

  for (let i = 0; i < active.length; i++) {
    if (active[i].time <= now) {
      current = active[i]
    }
    if (active[i].time > now) {
      const diff = active[i].time.getTime() - now.getTime()
      if (diff < untilNextMs) {
        untilNextMs = diff
        next = active[i]
      }
    }
  }

  // Past Isha — next is Fajr tomorrow
  if (untilNextMs === Infinity) {
    untilNextMs = active[0].time.getTime() + 24 * 60 * 60 * 1000 - now.getTime()
    next = active[0]
  }

  return { current, next, untilNextMs }
}

export function formatTime(date: Date): { time: string; period: string } {
  const h = date.getHours()
  const m = date.getMinutes().toString().padStart(2, '0')
  const period = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 || 12
  return { time: `${h12}:${m}`, period }
}
