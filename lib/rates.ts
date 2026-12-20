'use client'

// อัตราค่าน้ำ/ไฟ เก็บใน localStorage (หน้าออกบิลใช้ key เดียวกัน)
import { useSyncExternalStore } from 'react'

const keys = { electric: 'maliving_electric_rate', water: 'maliving_water_rate' } as const
const defaults = { electric: '8', water: '18' } as const
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

export function useRate(type: 'electric' | 'water') {
  return useSyncExternalStore(subscribe, () => localStorage.getItem(keys[type]) ?? defaults[type], () => defaults[type])
}

export function saveRates(electric: string, water: string) {
  localStorage.setItem(keys.electric, electric)
  localStorage.setItem(keys.water, water)
  listeners.forEach(listener => listener())
}
