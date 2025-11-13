import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getBackendOrigin = () => {
  const apiUrl = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:5000/api'
  const base = (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173')
  try {
    const parsed = new URL(apiUrl, base)
    // Remove potential /api suffix to get the origin/base path
    return parsed.href.replace(/\/?api\/?$/, '')
  } catch {
    return apiUrl.replace(/\/?api\/?$/, '')
  }
}

export const resolveMediaUrl = (url?: string | null) => {
  if (!url) return undefined
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url
  const origin = getBackendOrigin()
  if (url.startsWith('/')) return `${origin}${url}`
  return `${origin}/${url}`
}
