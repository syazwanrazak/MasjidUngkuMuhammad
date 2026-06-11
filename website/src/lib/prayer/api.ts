const BASE = 'https://api.waktusolat.app'

export interface ApiPrayerDay {
  day: number
  hijri: string
  fajr: number
  syuruk: number
  dhuhr: number
  asr: number
  maghrib: number
  isha: number
}

export interface MonthData {
  zone: string
  year: number
  month_number: number
  prayers: ApiPrayerDay[]
}

export async function fetchMonthData(
  zone: string,
  year: number,
  month: number,
): Promise<MonthData | null> {
  // Try explicit year/month path, then fall back to the default current-month endpoint
  const urls = [
    `${BASE}/v2/solat/${zone}/${year}/${month}`,
    `${BASE}/v2/solat/${zone}`,
  ]

  for (const url of urls) {
    try {
      const res = await fetch(url)
      if (!res.ok) continue
      const data: MonthData = await res.json()
      if (data.month_number === month && data.year === year) return data
    } catch {
      // network error — try next URL
    }
  }

  return null
}
