'use client'
import { useState, useEffect } from 'react'
import { fetchMonthData, type MonthData } from '@/lib/prayer/api'
import { parsePrayerDay, getCurrentAndNext } from '@/lib/prayer/calculate'
import type { PrayerTime } from '@/types'

const DEFAULT_ZONE = process.env.NEXT_PUBLIC_PRAYER_ZONE ?? 'WLY01'

type WeekDay = { date: Date; prayers: PrayerTime[] }

export function usePrayerTimes(zone = DEFAULT_ZONE) {
  const [now, setNow] = useState<Date | null>(null)
  const [monthData, setMonthData] = useState<MonthData | null>(null)
  const [nextMonthData, setNextMonthData] = useState<MonthData | null>(null)

  // Fetch current month + next month (for weekly view near end of month)
  useEffect(() => {
    const today = new Date()
    const y = today.getFullYear()
    const m = today.getMonth() + 1
    const nextM = m === 12 ? 1 : m + 1
    const nextY = m === 12 ? y + 1 : y

    fetchMonthData(zone, y, m).then(d => { if (d) setMonthData(d) })
    fetchMonthData(zone, nextY, nextM).then(d => { if (d) setNextMonthData(d) })
  }, [zone])

  // Tick every minute to keep "next prayer" countdown live
  useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const timer = setInterval(tick, 60_000)
    return () => clearInterval(timer)
  }, [])

  // Today's prayers
  const prayers: PrayerTime[] = (() => {
    if (!monthData || !now) return []
    const apiDay = monthData.prayers.find(p => p.day === now.getDate())
    return apiDay ? parsePrayerDay(apiDay) : []
  })()

  // 7-day window from today (spans into next month if needed)
  const weekly: WeekDay[] = (() => {
    if (!monthData || !now) return []
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now)
      d.setDate(now.getDate() + i)
      d.setHours(0, 0, 0, 0)

      const spansNextMonth = d.getMonth() !== now.getMonth()
      const data = spansNextMonth ? nextMonthData : monthData
      const apiDay = data?.prayers.find(p => p.day === d.getDate())

      return { date: d, prayers: apiDay ? parsePrayerDay(apiDay) : [] }
    })
  })()

  const { current, next, untilNextMs } = prayers.length
    ? getCurrentAndNext(prayers)
    : { current: null, next: null, untilNextMs: 0 }

  const hoursUntil = Math.floor(untilNextMs / 3_600_000)
  const minsUntil  = Math.floor((untilNextMs % 3_600_000) / 60_000)

  return { prayers, current, next, hoursUntil, minsUntil, now, weekly, mounted: now !== null }
}
