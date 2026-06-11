import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Timestamp } from 'firebase/firestore'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatMalayDate(date: Date | Timestamp): string {
  const d = 'toDate' in date ? date.toDate() : date
  return d.toLocaleDateString('ms-MY', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}

export function formatShortDate(date: Date | Timestamp): string {
  const d = 'toDate' in date ? date.toDate() : date
  return d.toLocaleDateString('ms-MY', { day: 'numeric', month: 'short' })
}

export function isPast(date: Date | Timestamp): boolean {
  const d = 'toDate' in date ? date.toDate() : date
  return d < new Date()
}

export function pct(raised: number, goal: number): number {
  return Math.min(100, Math.round((raised / goal) * 100))
}
